/** Desenha as folhas de quadros feitas por tools/projetos.py. Entre dois quadros vizinhos há uma fusão,
    para 20 quadros parecerem contínuos. O laço só roda enquanto algo se mexe. */

const TURN = { cols: 11, rows: 3 };
const ACTION = { cols: 5, rows: 4, count: 20 };
/** Duração do gesto e da passagem entre o gesto e o giro, em ms. */
const GESTURE = 1500;
const BLEND = 200;
/** Distância do mouse ao centro do objeto que dá o giro máximo, em px. */
const REACH = { x: 620, y: 420 };

interface Sheets {
  turn?: string;
  action: string;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function load(src: string) {
  const image = new Image();
  image.decoding = 'async';
  image.src = src;
  return image.decode().then(() => image);
}

export function startObject(canvas: HTMLCanvasElement, sheets: Sheets): () => void {
  const context = canvas.getContext('2d');
  if (!context) return () => {};
  const ctx = context;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

  let turn: HTMLImageElement | null = null;
  let action: HTMLImageElement | null = null;
  let stopped = false;
  let requested = false;
  let visible = false;
  let raf = 0;
  let last = 0;
  // posição na grade de ângulos; o centro é a vista de frente
  const middle = { col: (TURN.cols - 1) / 2, row: (TURN.rows - 1) / 2 };
  const at = { ...middle };
  const target = { ...middle };
  let pointer: { x: number; y: number } | null = null;
  /** Tempo do gesto em ms; `null` quando não há gesto. */
  let gesture: number | null = null;
  /** Quanto da imagem é gesto (1) ou giro (0). */
  let mix = 0;

  function cell(sheet: HTMLImageElement, cols: number, rows: number, col: number, row: number, alpha: number) {
    if (alpha <= 0.004) return;
    const w = sheet.naturalWidth / cols;
    const h = sheet.naturalHeight / rows;
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.drawImage(sheet, col * w, row * h, w, h, 0, 0, canvas.width, canvas.height);
  }

  function drawTurn(sheet: HTMLImageElement) {
    const col = Math.min(TURN.cols - 2, Math.floor(at.col));
    const row = Math.min(TURN.rows - 2, Math.floor(at.row));
    const x = at.col - col;
    const y = at.row - row;
    // média ponderada dos quatro ângulos vizinhos, empilhada em camadas
    const cells: [number, number, number][] = [
      [col, row, (1 - x) * (1 - y)],
      [col + 1, row, x * (1 - y)],
      [col, row + 1, (1 - x) * y],
      [col + 1, row + 1, x * y],
    ];
    let total = 0;
    for (const [c, r, weight] of cells) {
      total += weight;
      if (weight > 0) cell(sheet, TURN.cols, TURN.rows, c, r, weight / total);
    }
  }

  function drawAction(sheet: HTMLImageElement, alpha: number) {
    const position = clamp((gesture ?? GESTURE) / GESTURE, 0, 1) * (ACTION.count - 1);
    const frame = Math.min(ACTION.count - 2, Math.floor(position));
    const between = position - frame;
    const cellAt = (index: number, a: number) => cell(sheet, ACTION.cols, ACTION.rows, index % ACTION.cols, Math.floor(index / ACTION.cols), a);
    if (alpha >= 1) {
      cellAt(frame, 1);
      cellAt(frame + 1, between);
    } else {
      cellAt(between < 0.5 ? frame : frame + 1, alpha);
    }
  }

  function aim() {
    if (!turn) return;
    if (gesture !== null || mix > 0) {
      // o gesto foi renderizado de frente: o objeto volta para a frente antes e só se vira depois
      Object.assign(target, middle);
      return;
    }
    const box = canvas.getBoundingClientRect();
    let x = 0;
    let y = 0;
    if (pointer) {
      x = clamp((pointer.x - box.left - box.width / 2) / REACH.x, -1, 1);
      y = clamp((pointer.y - box.top - box.height / 2) / REACH.y, -1, 1);
    } else if (!mouse) {
      // no toque, uma volta de lado a lado enquanto o objeto atravessa a tela
      x = clamp(((box.top + box.height / 2) / innerHeight - 0.5) * 2.4, -1, 1);
    }
    // para sempre num ângulo que existe, sem imagem dobrada
    target.col = Math.round(middle.col * (1 + x));
    target.row = Math.round(middle.row * (1 + y));
  }

  /** Depois do gesto, confere se o mouse pede outro ângulo. */
  function turned() {
    aim();
    return at.col !== target.col || at.row !== target.row;
  }

  function tick(now: number) {
    raf = 0;
    if (stopped || !visible) {
      last = 0;
      return;
    }
    const delta = last ? Math.min(50, now - last) : 16;
    last = now;

    aim();
    const ease = 1 - Math.exp(-delta / 90);
    at.col += (target.col - at.col) * ease;
    at.row += (target.row - at.row) * ease;
    if (Math.abs(target.col - at.col) < 0.01) at.col = target.col;
    if (Math.abs(target.row - at.row) < 0.01) at.row = target.row;

    const front = !turn || (Math.abs(at.col - middle.col) < 0.15 && Math.abs(at.row - middle.row) < 0.15);
    if (gesture !== null && front) {
      gesture += delta;
      if (gesture > GESTURE + 350) gesture = null;
    }
    const step = delta / BLEND;
    // a miniatura não tem giro: fica sempre na folha do gesto
    mix = turn ? clamp(mix + (gesture !== null && front ? step : -step), 0, 1) : 1;

    if (turn && mix < 1) drawTurn(turn);
    if (action && mix > 0) drawAction(action, mix);

    const moving = gesture !== null || (turn && mix > 0) || turned();
    if (moving) raf = requestAnimationFrame(tick);
    else last = 0;
  }

  const wake = () => {
    if (!raf && visible && !stopped) raf = requestAnimationFrame(tick);
  };

  function play() {
    if (!action || gesture !== null) return;
    gesture = 0;
    wake();
  }

  async function prepare() {
    requested = true;
    try {
      const [first, second] = await Promise.all([load(sheets.action), sheets.turn ? load(sheets.turn) : null]);
      if (stopped) return;
      canvas.width = first.naturalWidth / ACTION.cols;
      canvas.height = first.naturalHeight / ACTION.rows;
      action = first;
      turn = second;
      if (visible) play();
    } catch {
      // sem as folhas, a imagem parada continua no lugar
    }
  }

  // baixa um pouco antes de aparecer; o gesto espera o objeto estar mesmo à vista
  const near = new IntersectionObserver(([entry]) => entry?.isIntersecting && !requested && void prepare(), { root: document, rootMargin: '240px 0px' });
  const seen = new IntersectionObserver(
    ([entry]) => {
      const now = Boolean(entry && entry.intersectionRatio >= 0.45);
      if (now && !visible) {
        visible = true;
        play();
        wake();
      } else if (entry && !entry.isIntersecting) {
        visible = false;
      }
    },
    { threshold: [0, 0.45] },
  );
  near.observe(canvas);
  seen.observe(canvas);

  const events = new AbortController();
  const { signal } = events;
  canvas.addEventListener('pointerenter', play, { signal });
  canvas.addEventListener('pointerdown', play, { signal });
  if (sheets.turn && mouse) {
    addEventListener(
      'pointermove',
      (event) => {
        pointer = { x: event.clientX, y: event.clientY };
        wake();
      },
      { passive: true, signal },
    );
    document.documentElement.addEventListener(
      'pointerleave',
      () => {
        pointer = null;
        wake();
      },
      { signal },
    );
  } else if (sheets.turn) {
    addEventListener('scroll', wake, { passive: true, signal });
  }

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    near.disconnect();
    seen.disconnect();
    events.abort();
  };
}
