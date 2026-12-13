/* =========================
   POSE DEMO
   Ilustração do que o projeto de visão computacional faz: um esqueleto de 17 pontos no
   formato COCO (o mesmo do RTMPose) fazendo agachamento, com a caixa da detecção, o ID do
   rastreamento, o ângulo do joelho e a contagem de repetições. Uma segunda pessoa passa ao
   fundo, com outro ID. Tudo é animado aqui, em canvas 2D com uma projeção 3D simples:
   não há câmera nem modelo de IA rodando no navegador.

   createPoseDemo(canvas, { labels, layers, reduced })
     labels  — textos (PT/EN)
     layers  — { detect, pose, track, angle }: camadas visíveis
     → { setLayer(name, on), destroy() }
========================= */

// pares de pontos ligados por um osso (COCO)
const BONES = [
  [15, 13], [13, 11], [16, 14], [14, 12], [11, 12], [5, 11], [6, 12], [5, 6],
  [5, 7], [6, 8], [7, 9], [8, 10], [1, 2], [0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6]
];

const v = (x, y, z) => ({ x, y, z });
const add = (a, b, k = 1) => v(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k);
const mid = (a, b) => v((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);

/** 17 pontos de alguém agachando; d vai de 0 (em pé) a 1 (embaixo) */
function squat(d) {
  const p = new Array(17);
  const shin = d * 0.72;
  const thigh = d * 1.62;
  const lean = d * 0.62;
  const arms = d * 1.42;
  [[1, 15, 13, 11], [-1, 16, 14, 12]].forEach(([s, ankle, knee, hip]) => {
    p[ankle] = v(s * 0.15, 0, 0);
    p[knee] = add(p[ankle], v(s * 0.035 * d, Math.cos(shin), Math.sin(shin)), 0.46);
    p[hip] = v(s * 0.1, p[knee].y + 0.46 * Math.cos(thigh), p[knee].z - 0.46 * Math.sin(thigh));
  });
  // ombros e braços dependem do meio do quadril, então vêm depois dos dois lados
  const hc = mid(p[11], p[12]);
  [[1, 5, 7, 9], [-1, 6, 8, 10]].forEach(([s, sh, el, wr]) => {
    p[sh] = v(s * 0.18, hc.y + 0.5 * Math.cos(lean), hc.z + 0.5 * Math.sin(lean));
    p[el] = add(p[sh], v(s * 0.02, -Math.cos(arms), Math.sin(arms)), 0.28);
    p[wr] = add(p[el], v(0, -Math.cos(arms), Math.sin(arms)), 0.26);
  });
  const sc = mid(p[5], p[6]);
  const head = v(0, sc.y + 0.2, sc.z + 0.2 * Math.sin(lean) + 0.03);
  p[0] = add(head, v(0, 0, 0.1));
  p[1] = add(head, v(0.035, 0.035, 0.085));
  p[2] = add(head, v(-0.035, 0.035, 0.085));
  p[3] = add(head, v(0.08, 0.01, 0));
  p[4] = add(head, v(-0.08, 0.01, 0));
  return p;
}

/** 17 pontos de alguém andando de lado, em x; ph é a fase do passo */
function walk(px, ph) {
  const p = new Array(17);
  const swing = 0.42 * Math.sin(ph);
  [[1, 15, 13, 11, 5, 7, 9, swing], [-1, 16, 14, 12, 6, 8, 10, -swing]].forEach(([s, ankle, knee, hip, sh, el, wr, a]) => {
    const bend = Math.max(0, -Math.sin(ph * s + 0.6)) * 0.5;
    p[hip] = v(px, 0.93, s * 0.1);
    p[knee] = add(p[hip], v(Math.sin(a), -Math.cos(a), 0), 0.45);
    p[ankle] = add(p[knee], v(Math.sin(a - bend), -Math.cos(a - bend), 0), 0.45);
    p[sh] = v(px + 0.04, 1.45, s * 0.18);
    p[el] = add(p[sh], v(Math.sin(-a * 0.8), -Math.cos(a * 0.8), 0), 0.28);
    p[wr] = add(p[el], v(Math.sin(-a * 0.8) + 0.25, -Math.cos(a * 0.8), 0), 0.25);
  });
  const head = v(px + 0.08, 1.66, 0);
  p[0] = add(head, v(0.1, 0, 0));
  p[1] = add(head, v(0.085, 0.035, 0.035));
  p[2] = add(head, v(0.085, 0.035, -0.035));
  p[3] = add(head, v(0, 0.01, 0.08));
  p[4] = add(head, v(0, 0.01, -0.08));
  return p;
}

function angleAt(a, b, c) {
  const u = v(a.x - b.x, a.y - b.y, a.z - b.z);
  const w = v(c.x - b.x, c.y - b.y, c.z - b.z);
  const dot = u.x * w.x + u.y * w.y + u.z * w.z;
  const n = Math.hypot(u.x, u.y, u.z) * Math.hypot(w.x, w.y, w.z);
  return (Math.acos(Math.max(-1, Math.min(1, dot / n))) * 180) / Math.PI;
}

export function createPoseDemo(canvas, { labels, layers = {}, reduced = false } = {}) {
  const ctx = canvas.getContext('2d');
  const on = { detect: true, pose: true, track: true, angle: true, ...layers };
  let yaw = 0.55;
  let dragging = null;
  let lastInput = -1e9;
  let raf = 0;
  let visible = false;
  let start = performance.now();
  let reps = 0;
  let wasDown = false;
  const trail = [];
  let w = 0;
  let h = 0;

  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = r.width;
    h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // projeção: gira em y (yaw), perspectiva leve, chão em y = 0
  function project(pt, offsetX = 0, scale = 1) {
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    const x = (pt.x + offsetX) * c + pt.z * s;
    const z = -(pt.x + offsetX) * s + pt.z * c;
    const k = (h * 0.36 * scale) / (1 - z * 0.12);
    return { x: w * 0.5 + x * k, y: h * 0.86 - pt.y * k, z };
  }

  function drawFloor() {
    ctx.strokeStyle = 'rgba(255, 40, 40, .12)';
    ctx.lineWidth = 1;
    for (let i = -4; i <= 4; i++) {
      const a = project(v(i * 0.5, 0, -2));
      const b = project(v(i * 0.5, 0, 2));
      const c = project(v(-2, 0, i * 0.5));
      const d = project(v(2, 0, i * 0.5));
      ctx.beginPath();
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y);
      ctx.stroke();
    }
  }

  function box(pts, color, label) {
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    const pad = 14;
    const x0 = Math.min(...xs) - pad;
    const y0 = Math.min(...ys) - pad * 1.6;
    const x1 = Math.max(...xs) + pad;
    const y1 = Math.max(...ys) + pad * 0.6;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    ctx.setLineDash([]);
    ctx.font = '500 11px "Geist Mono", monospace';
    const tw = ctx.measureText(label).width + 10;
    ctx.fillStyle = color;
    ctx.fillRect(x0, y0 - 18, tw, 18);
    ctx.fillStyle = '#0b0909';
    ctx.fillText(label, x0 + 5, y0 - 5);
    return { x0, y0, x1, y1 };
  }

  function skeleton(pts, alpha) {
    ctx.lineCap = 'round';
    BONES.forEach(([a, b]) => {
      ctx.strokeStyle = `rgba(255, 59, 59, ${alpha})`;
      ctx.shadowColor = 'rgba(255, 0, 0, .8)';
      ctx.shadowBlur = 10 * alpha;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pts[a].x, pts[a].y);
      ctx.lineTo(pts[b].x, pts[b].y);
      ctx.stroke();
    });
    ctx.shadowBlur = 0;
    pts.forEach((p) => {
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function hud(text, x, y, color = 'rgba(242, 235, 230, .8)', align = 'left') {
    ctx.font = '500 11px "Geist Mono", monospace';
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.textAlign = 'left';
  }

  function frame(now) {
    raf = 0;
    const t = reduced ? 1.1 : (now - start) / 1000;
    // sem ninguém arrastando, a câmera balança devagar para mostrar que é 3D
    if (!dragging && !reduced && now - lastInput > 2500) yaw += Math.sin(t * 0.4) * 0.0025;

    ctx.clearRect(0, 0, w, h);
    drawFloor();

    // quem anda ao fundo (id 7)
    const px = ((t * 0.55) % 6) - 3;
    const walker = walk(px, t * 5.2).map((p) => project(add(p, v(0, 0, -2.4)), 0, w < 440 ? 0.62 : 0.8));
    if (on.pose) skeleton(walker, 0.45);
    if (on.detect) box(walker, 'rgba(255, 140, 140, .55)', on.track ? `${labels.person} · id 7 · 0.91` : `${labels.person} · 0.91`);

    // quem agacha (id 3)
    const d = reduced ? 0.7 : (1 - Math.cos((t * Math.PI * 2) / 2.8)) / 2;
    const raw = squat(d);
    const pts = raw.map((p) => project(p, 0.35));
    if (d > 0.85) wasDown = true;
    if (wasDown && d < 0.15) {
      wasDown = false;
      reps += 1;
    }
    const hip = mid(pts[11], pts[12]);
    trail.push({ x: hip.x, y: hip.y });
    if (trail.length > 70) trail.shift();
    if (on.track) {
      ctx.strokeStyle = 'rgba(255, 59, 59, .35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      trail.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
    }
    if (on.pose) skeleton(pts, 1);
    const score = (0.95 + Math.sin(t * 3) * 0.02).toFixed(2);
    if (on.detect) box(pts, '#ff3b3b', on.track ? `${labels.person} · id 3 · ${score}` : `${labels.person} · ${score}`);

    // canvas estreito (celular): os textos de apoio sobem para o canto, longe das pessoas
    const narrow = w < 440;
    if (on.angle) {
      const knee = Math.round(angleAt(raw[11], raw[13], raw[15]));
      const k = pts[13];
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(k.x, k.y, 16, 0, Math.PI * 2);
      ctx.stroke();
      hud(`${narrow ? '' : `${labels.knee} `}${knee}°`, k.x + 22, k.y + 4, '#fff');
      if (narrow) {
        hud(`${labels.reps}: ${reps} · ${d > 0.5 ? labels.down : labels.up}`, 14, 40, '#ff3b3b');
      } else {
        hud(`${labels.reps}: ${reps}`, 14, h - 16, '#ff3b3b');
        hud(d > 0.5 ? labels.down : labels.up, 14, h - 32, 'rgba(242, 235, 230, .6)');
      }
    }

    hud('● REC · CAM 02', 14, 22, '#ff3b3b');
    if (!narrow) hud('RTMPose-S · 17 kp', w - 14, 22, 'rgba(242, 235, 230, .6)', 'right');

    if (!reduced && visible) raf = requestAnimationFrame(frame);
  }

  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  // arrastar gira a cena
  const onDown = (e) => {
    dragging = { x: e.clientX, yaw };
    canvas.setPointerCapture(e.pointerId);
    lastInput = performance.now();
  };
  const onMove = (e) => {
    if (!dragging) return;
    yaw = dragging.yaw + (e.clientX - dragging.x) * 0.01;
    lastInput = performance.now();
    if (reduced) kick();
  };
  const onUp = () => {
    dragging = null;
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  const ro = new ResizeObserver(() => {
    resize();
    kick();
  });
  ro.observe(canvas);

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      start = performance.now() - 1000;
      kick();
    }
  });
  io.observe(canvas);

  return {
    setLayer(name, value) {
      on[name] = value;
      kick();
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    }
  };
}
