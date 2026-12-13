/* =========================
   SPRITE TURN
   Objeto 3D pré-renderizado que se vira para o cursor.

   Cada objeto foi renderizado no Blender em `cols` × `rows` ângulos (tools/3d/), todos
   numa única imagem (sprite). Aqui só se escolhe qual quadro mostrar: o quadro do ângulo
   que aponta para o cursor. Sem WebGL: o custo por quadro é mudar um background-position.

   createSpriteTurn(items, options)
     items:   [{ el, src }] — el recebe a sprite por cima da imagem estática; src é a sprite
     options: cols, rows       — grade da sprite
              rangeX, rangeY   — distância (px) do cursor ao objeto que dá o giro máximo
              rest()           — ponto {x, y} para onde olham quando o cursor sai da página
              root             — elemento observado: as sprites só baixam e animam perto da tela
              tilt             — no celular: segue a inclinação do aparelho (giroscópio) em
                                 vez do cursor; as sprites só baixam quando chega a 1ª leitura
========================= */

export function createSpriteTurn(items, {
  cols = 11,
  rows = 3,
  rangeX = 460,
  rangeY = 320,
  rest = null,
  root = document.body,
  tilt = false
} = {}) {
  const state = items.map(({ el, src }) => {
    const layer = document.createElement('div');
    layer.className = 'sprite-turn';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.backgroundSize = `${cols * 100}% ${rows * 100}%`;
    el.append(layer);
    return { el, src, layer, x: 0, y: 0, col: -1, row: -1, loaded: false };
  });

  let pointer = null;
  let visible = false;
  let raf = 0;
  let tilted = null; // {x, y} de -1 a 1, vindo do giroscópio
  let level = null; // inclinação "neutra": acompanha devagar como a pessoa segura o celular

  const clamp = (v) => Math.max(-1, Math.min(1, v));

  function load() {
    if (tilt && !tilted) return; // sem leitura do giroscópio, não vale baixar
    state.forEach((s) => {
      if (s.loaded) return;
      s.loaded = true;
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        s.layer.style.backgroundImage = `url("${s.src}")`;
        s.col = -1; // força desenhar o quadro atual
        s.layer.classList.add('is-ready');
      };
      img.src = s.src;
    });
  }

  function frame() {
    raf = 0;
    if (!visible) return;
    const target = tilt ? tilted : pointer || (rest && rest());
    let moving = false;

    state.forEach((s) => {
      let tx = 0;
      let ty = 0;
      if (tilt && target) {
        tx = target.x;
        ty = target.y;
      } else if (target) {
        const r = s.el.getBoundingClientRect();
        tx = clamp((target.x - (r.left + r.width / 2)) / rangeX);
        ty = clamp((target.y - (r.top + r.height / 2)) / rangeY);
      }
      // suaviza a virada: o objeto alcança o cursor em alguns quadros, sem saltos
      s.x += (tx - s.x) * 0.14;
      s.y += (ty - s.y) * 0.14;
      if (Math.abs(tx - s.x) > 0.002 || Math.abs(ty - s.y) > 0.002) moving = true;

      const col = Math.round(((s.x + 1) / 2) * (cols - 1));
      const row = Math.round(((s.y + 1) / 2) * (rows - 1));
      if (col !== s.col || row !== s.row) {
        s.col = col;
        s.row = row;
        s.layer.style.backgroundPosition =
          `${(col / (cols - 1)) * 100}% ${rows > 1 ? (row / (rows - 1)) * 100 : 0}%`;
      }
    });

    // a órbita gira o tempo todo, então a posição de cada objeto muda mesmo com o cursor parado
    if (moving || target) raf = requestAnimationFrame(frame);
  }

  const wake = () => {
    if (!raf && visible) raf = requestAnimationFrame(frame);
  };

  const onMove = (e) => {
    pointer = { x: e.clientX, y: e.clientY };
    wake();
  };
  const onLeave = () => {
    pointer = null;
    wake();
  };

  // giroscópio: gamma inclina para os lados, beta para frente e para trás
  const onOrient = (e) => {
    if (e.gamma == null || e.beta == null) return;
    const angle = (screen.orientation && screen.orientation.angle) || 0;
    let side = e.gamma;
    let front = e.beta;
    if (angle === 90) [side, front] = [e.beta, -e.gamma];
    else if (angle === 270 || angle === -90) [side, front] = [-e.beta, e.gamma];
    level = level == null ? front : level + (front - level) * 0.02;
    const first = !tilted;
    tilted = { x: clamp(side / 25), y: clamp((front - level) / 18) };
    if (first) load();
    wake();
  };

  if (tilt) {
    window.addEventListener('deviceorientation', onOrient);
  } else {
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
  }

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      load();
      wake();
    }
  }, { rootMargin: '200px 0px' });
  io.observe(root);

  return {
    destroy() {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('deviceorientation', onOrient);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      state.forEach((s) => s.layer.remove());
    }
  };
}
