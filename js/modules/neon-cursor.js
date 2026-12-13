/* =========================
   CURSOR NEON
   No computador, o cursor vira um ponto neon com um anel que vem atrás e um rastro curto.
   Sobre botões, links e objetos 3D, o anel cresce e é puxado um pouco para o centro do
   elemento, como um ímã. Some no toque, com movimento reduzido e em campos de texto.

   Janelas abertas com showModal() ficam numa camada acima de tudo, inclusive deste cursor;
   por isso, com uma janela aberta, o cursor normal do sistema volta.
========================= */

const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const MAGNETIC = 'a, button, summary, label, [role="button"], .orbit-item, .kb-key, .pd3d, .pose-canvas, .hours-seg';
const TEXT = 'input, textarea, select, [contenteditable="true"]';

if (fine && !reduced) {
  const root = document.documentElement;
  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  const trail = document.createElement('canvas');
  trail.className = 'cursor-trail';
  [trail, ring, dot].forEach((el) => {
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
  });
  const ctx = trail.getContext('2d');

  const pointer = { x: -100, y: -100 };
  const ringPos = { x: -100, y: -100 };
  let ringSize = 1;
  let target = null; // elemento magnético sob o cursor
  const points = [];
  let raf = 0;
  let visible = false;

  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    trail.width = innerWidth * dpr;
    trail.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const dialogOpen = () => Boolean(document.querySelector('dialog[open]'));

  function frame() {
    raf = 0;
    // com o ímã, o anel mira entre o cursor e o centro do elemento
    let tx = pointer.x;
    let ty = pointer.y;
    let size = 1;
    if (target) {
      const r = target.getBoundingClientRect();
      const big = r.width > 160 || r.height > 120;
      tx = pointer.x + ((r.left + r.width / 2) - pointer.x) * (big ? 0.08 : 0.3);
      ty = pointer.y + ((r.top + r.height / 2) - pointer.y) * (big ? 0.08 : 0.3);
      size = big ? 1.5 : 1.9;
    }
    ringPos.x += (tx - ringPos.x) * 0.22;
    ringPos.y += (ty - ringPos.y) * 0.22;
    ringSize += (size - ringSize) * 0.2;
    ring.style.transform = `translate(${ringPos.x}px, ${ringPos.y}px) translate(-50%, -50%) scale(${ringSize})`;
    dot.style.transform = `translate(${pointer.x}px, ${pointer.y}px) translate(-50%, -50%)`;

    // rastro: os últimos pontos, cada vez mais finos e apagados
    points.push({ x: pointer.x, y: pointer.y });
    if (points.length > 14) points.shift();
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = 1; i < points.length; i++) {
      const k = i / points.length;
      ctx.strokeStyle = `rgba(255, 40, 40, ${k * 0.45})`;
      ctx.lineWidth = k * 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(points[i - 1].x, points[i - 1].y);
      ctx.lineTo(points[i].x, points[i].y);
      ctx.stroke();
    }

    const settled = Math.abs(tx - ringPos.x) < 0.3 && Math.abs(ty - ringPos.y) < 0.3
      && Math.abs(size - ringSize) < 0.01 && points.every((p) => p.x === pointer.x && p.y === pointer.y);
    if (!settled) raf = requestAnimationFrame(frame);
  }

  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  const setVisible = (on) => {
    if (on === visible) return;
    visible = on;
    root.classList.toggle('has-neon-cursor', on);
  };

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    const el = e.target instanceof Element ? e.target : null;
    // em campo de texto e com janela aberta, volta o cursor do sistema
    setVisible(!dialogOpen() && !el?.closest(TEXT));
    const next = el?.closest(MAGNETIC) || null;
    if (next !== target) {
      target = next;
      ring.classList.toggle('is-magnetic', Boolean(target));
    }
    wake();
  }, { passive: true });

  window.addEventListener('pointerdown', () => ring.classList.add('is-down'));
  window.addEventListener('pointerup', () => ring.classList.remove('is-down'));
  document.documentElement.addEventListener('pointerleave', () => setVisible(false));
  // abrir uma janela sem mexer o mouse (Esc, atalho, link) também devolve o cursor normal
  new MutationObserver(() => {
    if (dialogOpen()) setVisible(false);
  }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['open'] });
}
