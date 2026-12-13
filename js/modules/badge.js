/* =========================
   CRACHÁ 3D (LANYARD)
========================= */

import { fontsReady } from './fonts-ready.js';

// o lanyard (e o three.js, ~300 KB) só é baixado depois que a página pinta o conteúdo

const holder = document.querySelector('.hero-badge');
const stage = holder?.querySelector('.lanyard-stage');

const NAVY = '#071739';
const NAVY_LIGHT = '#0d2a63';
const SKY = '#38adfc';

// textos do crachá no idioma da página (a versão em inglês fica em /en/)
const T = document.documentElement.lang === 'en'
  ? {
      front: 'INTERN · SOFTWARE DEVELOPMENT', slogan: 'Where data becomes decisions',
      name: 'NAME', role: 'ROLE', roleValue: 'Development Intern',
      area: 'AREA', areaValue: 'Full-stack · Integrations · ERP · CRM',
      since: 'SINCE', sinceValue: 'Oct 2026', location: 'LOCATION', locationValue: 'Brasília, Brazil'
    }
  : {
      front: 'ESTAGIÁRIO · DESENVOLVIMENTO', slogan: 'Onde dados viram decisão',
      name: 'NOME', role: 'CARGO', roleValue: 'Estagiário de Desenvolvimento',
      area: 'ÁREA', areaValue: 'Fullstack · Integrações · ERP · CRM',
      since: 'DESDE', sinceValue: 'Out. 2026', location: 'LOCAL', locationValue: 'Brasília, DF'
    };

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

const canvasOf = (width, height) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext('2d')];
};

const cover = (ctx, image, width, height) => {
  const scale = Math.max(width / image.width, height / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
};

// frente: foto com nome e cargo embaixo
function drawFront(photo, logo) {
  const [canvas, ctx] = canvasOf(1024, 1440);
  cover(ctx, photo, 1024, 1440);

  const shade = ctx.createLinearGradient(0, 880, 0, 1440);
  shade.addColorStop(0, 'rgba(7, 23, 57, 0)');
  shade.addColorStop(0.55, 'rgba(7, 23, 57, 0.82)');
  shade.addColorStop(1, 'rgba(7, 23, 57, 0.97)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 880, 1024, 560);

  ctx.drawImage(logo, 64, 150, 200, (200 * logo.height) / logo.width);

  ctx.fillStyle = '#ffffff';
  ctx.font = '400 128px "Instrument Serif"';
  ctx.fillText('Thiago Brito', 64, 1290);

  ctx.fillStyle = SKY;
  ctx.font = '500 34px "Geist Mono"';
  ctx.fillText(T.front, 68, 1360);

  return canvas;
}

// verso: logo da empresa e os dados do crachá
function drawBack(logo) {
  const [canvas, ctx] = canvasOf(1024, 1440);
  const bg = ctx.createLinearGradient(0, 0, 1024, 1440);
  bg.addColorStop(0, NAVY);
  bg.addColorStop(1, NAVY_LIGHT);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1440);

  const logoWidth = 620;
  ctx.drawImage(logo, (1024 - logoWidth) / 2, 190, logoWidth, (logoWidth * logo.height) / logo.width);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#a9c3e8';
  ctx.font = '400 36px Geist';
  ctx.fillText(T.slogan, 512, 510);

  ctx.fillStyle = 'rgba(56, 173, 252, 0.35)';
  ctx.fillRect(90, 565, 844, 2);

  ctx.textAlign = 'left';
  const field = (label, value, x, y, size = 50) => {
    ctx.fillStyle = SKY;
    ctx.font = '500 26px "Geist Mono"';
    ctx.fillText(label, x, y);
    ctx.fillStyle = '#ffffff';
    ctx.font = `500 ${size}px Geist`;
    ctx.fillText(value, x, y + size + 10);
  };

  field(T.name, 'Thiago da Costa Brito', 90, 650);
  field(T.role, T.roleValue, 90, 800, 44);
  field(T.area, T.areaValue, 90, 940, 44);
  field(T.since, T.sinceValue, 90, 1080, 44);
  field(T.location, T.locationValue, 540, 1080, 44);

  // código de barras decorativo
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  let x = 90;
  const bars = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 2, 3, 1, 2, 4, 1, 1, 2, 1, 3, 2, 1, 1, 4, 2, 1, 3, 1, 2];
  bars.forEach((w, i) => {
    if (i % 2 === 0) ctx.fillRect(x, 1250, w * 5, 90);
    x += w * 5 + 4;
  });
  ctx.fillStyle = '#a9c3e8';
  ctx.font = '400 28px "Geist Mono"';
  ctx.textAlign = 'right';
  ctx.fillText('cdssolutions.com.br', 934, 1330);

  return canvas;
}

// cordão: logo repetida sobre o azul da marca
function drawStrap(logo) {
  const [canvas, ctx] = canvasOf(1400, 200);
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, 1400, 200);
  const height = 132;
  const width = (height * logo.width) / logo.height;
  [130, 830].forEach((x) => ctx.drawImage(logo, x, (200 - height) / 2, width, height));
  ctx.fillStyle = SKY;
  [600, 1300].forEach((x) => ctx.fillRect(x, 92, 16, 16));
  return canvas;
}

// espera a página carregar e o navegador ficar livre, para o crachá não atrasar o texto
const whenIdle = () => new Promise((resolve) => {
  const idle = () => ('requestIdleCallback' in window
    ? requestIdleCallback(resolve, { timeout: 2000 })
    : setTimeout(resolve, 300));
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
});

async function start() {
  if (!stage) return;
  await whenIdle();
  // a versão no endereço garante que um lanyard.js antigo em cache não seja usado com este
  // badge.js (v2: imagens em canvas; v3: nudge(), o empurrão da rolagem)
  const { createLanyard } = await import('../components/lanyard.js?v=3');

  await fontsReady('400 128px "Instrument Serif"', '500 50px Geist', '500 26px "Geist Mono"');
  const [photo, logo] = await Promise.all([
    loadImage(new URL('../../assets/img/thiago-cracha.webp', import.meta.url).href),
    loadImage(new URL('../../assets/img/cds-logo.svg', import.meta.url).href)
  ]);

  const lanyard = createLanyard(stage, {
    frontImage: drawFront(photo, logo),
    backImage: drawBack(logo),
    strapImage: drawStrap(logo),
    cardColor: NAVY,
    finish: 'glossy',
    metal: 'silver',
    size: 0.6,
    strapLength: 0.42,
    strapWidth: 0.8
  });

  // sem WebGL a foto estática aparece no lugar
  holder.classList.toggle('is-3d', Boolean(lanyard));
  holder.classList.toggle('no-3d', !lanyard);
  if (lanyard && lanyard.nudge) swayOnScroll(lanyard);
}

/* a rolagem dá um tranco no crachá: rolando rápido, ele quica e balança, como se a página
   tivesse sido puxada. O empurrão é proporcional à velocidade e tem teto, para não voar */
function swayOnScroll(lanyard) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let lastY = window.scrollY;
  let lastT = performance.now();
  let raf = 0;
  const onScroll = () => {
    if (raf) return;
    raf = requestAnimationFrame((t) => {
      raf = 0;
      const dy = window.scrollY - lastY;
      const dt = Math.max(16, t - lastT);
      lastY = window.scrollY;
      lastT = t;
      if (window.scrollY > window.innerHeight * 1.2) return; // crachá fora da tela
      const speed = Math.max(-1, Math.min(1, dy / dt / 4)); // px/ms, normalizado
      if (Math.abs(speed) < 0.05) return;
      // descendo a página, o conteúdo sobe e o crachá "fica para trás": cai e tomba para frente
      lanyard.nudge(speed * 3, -speed * 14, speed * 6);
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}

start().catch(() => holder?.classList.add('no-3d'));
