/* =========================
   NAVEGAÇÃO GOOEY NO HEADER
========================= */

import { createGooeyNav } from '../components/gooey-nav.js';

const header = document.querySelector('.header');
const navBar = header?.querySelector('.nav');
const actions = navBar?.querySelector('.nav-actions');
const links = [...document.querySelectorAll('.nav-links a')];
const EN = document.documentElement.lang === 'en';

// mesmos links do menu do celular, com "Início" na frente
const items = [
  { label: EN ? 'Home' : 'Início', href: '#topo', section: document.querySelector('.intro') },
  ...links.map((link) => ({
    label: link.textContent.trim(),
    href: link.getAttribute('href'),
    section: document.querySelector(link.getAttribute('href'))
  }))
];

// enquanto a página rola até a seção clicada, o acompanhamento da rolagem fica pausado
let locked = false;
let unlockTimer = 0;

const unlock = () => {
  locked = false;
  clearTimeout(unlockTimer);
};

if (navBar && actions) {
  const host = document.createElement('div');
  host.className = 'gooey-host';
  navBar.insertBefore(host, actions);

  const gooey = createGooeyNav(host, {
    items,
    initialActiveIndex: 0,
    theme: 'dark',
    size: 'lg',
    frame: true,
    className: 'gooey-nav--glass',
    color: '#d90f0f',
    particleCount: 15,
    spread: 56,
    animationTime: 600,
    timeVariance: 300,
    gooeyness: 0.5,
    wobble: 0.5,
    hoverEffect: true,
    label: EN ? 'Main navigation' : 'Navegação principal',
    onChange: () => {
      locked = true;
      clearTimeout(unlockTimer);
      unlockTimer = setTimeout(unlock, 1500);
      window.addEventListener('scrollend', unlock, { once: true });
    }
  });

  // o vidro do componente puxava para o roxo; aqui ele segue o preto quente do site
  gooey.nav.style.setProperty('--gn-frame', 'rgba(34, 27, 27, 0.66)');

  header.classList.add('has-gooey');
  setupLiquidGlass(gooey.nav, 'nav-liquid');
  setupActions();

  // a bolinha acompanha a seção que está no meio da tela
  // blocos sem item próprio na navegação contam como a seção vizinha: o GitHub ao vivo,
  // que fecha a página depois do Contato, acende "Contato"
  const extras = [['.gh-section', '#contato']]
    .map(([block, owner]) => [document.querySelector(block), items.findIndex((item) => item.href === owner)])
    .filter(([el, index]) => el && index >= 0);
  const spy = new IntersectionObserver((entries) => {
    if (locked) return;
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      let index = items.findIndex((item) => item.section === entry.target);
      if (index < 0) index = extras.find(([el]) => el === entry.target)?.[1] ?? -1;
      if (index >= 0) gooey.setActive(index);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  items.forEach((item) => item.section && spy.observe(item.section));
  extras.forEach(([el]) => spy.observe(el));
}


/* =========================
   VIDRO LÍQUIDO DA BARRA
   Um filtro SVG desloca o que está atrás da barra perto das bordas curvas
   (refração), separando um pouco as cores como uma lente. O mapa de
   deslocamento é desenhado em canvas no tamanho exato da barra.
   Só o Chrome/Edge aceitam filtro SVG em backdrop-filter; nos outros
   navegadores fica o vidro desfocado do CSS.
========================= */

function displacementMap(width, height, band) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(width, height);
  const radius = height / 2;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      // ponto mais próximo no "eixo" da pílula
      const cx = Math.min(Math.max(px, radius), width - radius);
      const dx = px - cx;
      const dy = py - radius;
      const dist = Math.hypot(dx, dy) || 1e-6;
      const inside = radius - dist;
      let r = 128;
      let g = 128;
      if (inside > 0 && inside < band) {
        // quanto mais perto da borda, mais forte; a direção aponta para dentro
        const t = 1 - inside / band;
        const m = t * t;
        r = 128 - (dx / dist) * m * 127;
        g = 128 - (dy / dist) * m * 127;
      }
      const i = (y * width + x) * 4;
      image.data[i] = r;
      image.data[i + 1] = g;
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

/* =========================
   BOTÕES DO CANTO: >_ · PT · EN
   A mesma barra de vidro da navegação. O >_ abre o terminal sem mover a
   bolinha; PT/EN fazem a bolinha pular e só então trocam de página.
   Os botões originais continuam no HTML (sem JS, eles funcionam sozinhos).
========================= */

function setupActions() {
  const terminal = actions.querySelector('.terminal-toggle--icon');
  const langs = [...actions.querySelectorAll('.lang-switch a')];
  if (!terminal || langs.length < 2) return;

  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const host = document.createElement('div');
  host.className = 'gooey-host gooey-host--actions';
  actions.insertBefore(host, actions.querySelector('.menu-toggle'));

  const current = langs.findIndex((link) => link.hasAttribute('aria-current'));
  const gooey = createGooeyNav(host, {
    items: [
      { label: '>_', onClick: () => terminal.click() },
      ...langs.map((link) => ({ label: link.textContent.trim(), href: link.getAttribute('href') }))
    ],
    initialActiveIndex: current + 1,
    theme: 'dark',
    size: 'lg',
    frame: true,
    className: 'gooey-nav--glass gooey-nav--actions',
    color: '#d90f0f',
    particleCount: 12,
    spread: 40,
    animationTime: 600,
    timeVariance: 300,
    gooeyness: 0.5,
    wobble: 0.5,
    hoverEffect: true,
    label: EN ? 'Terminal and language' : 'Terminal e idioma'
  });
  gooey.nav.style.setProperty('--gn-frame', 'rgba(34, 27, 27, 0.66)');

  const [termLink, ...langLinks] = gooey.nav.querySelectorAll('.gooey-nav__list:not(.gooey-nav__list--active) .gooey-nav__link');
  termLink.classList.add('gooey-nav__link--term');
  termLink.setAttribute('aria-haspopup', 'dialog');
  termLink.setAttribute('aria-label', terminal.getAttribute('aria-label'));
  termLink.dataset.tip = `Terminal · ${mac ? '⌘K' : 'Ctrl K'}`;
  gooey.nav.querySelector('.gooey-nav__list--active .gooey-nav__link')?.classList.add('gooey-nav__link--term');

  langLinks.forEach((link, index) => {
    const original = langs[index];
    ['lang', 'hreflang', 'data-tip'].forEach((name) => {
      if (original.hasAttribute(name)) link.setAttribute(name, original.getAttribute(name));
    });
    // a bolinha pula para o idioma e a página troca quando a animação termina
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (index === current) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(() => { window.location.href = link.href; }, reduced ? 0 : 480);
    });
  });

  header.classList.add('has-gooey-actions');
  setupLiquidGlass(gooey.nav, 'nav-liquid-actions');
}

function setupLiquidGlass(nav, id) {
  if (!window.CSS?.supports?.('backdrop-filter', 'url(#a) blur(1px)')) return;
  // o Safari diz aceitar, mas ignora o filtro SVG
  if (/^((?!chrome|android).)*safari/i.test(navigator.userAgent)) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.position = 'absolute';
  // três deslocamentos levemente diferentes, um por canal de cor = aberração cromática
  svg.innerHTML = `
    <filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage result="map" preserveAspectRatio="none" x="0" y="0" />
      <feDisplacementMap in="SourceGraphic" in2="map" scale="48" xChannelSelector="R" yChannelSelector="G" result="dr" />
      <feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
      <feDisplacementMap in="SourceGraphic" in2="map" scale="54" xChannelSelector="R" yChannelSelector="G" result="dg" />
      <feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
      <feDisplacementMap in="SourceGraphic" in2="map" scale="60" xChannelSelector="R" yChannelSelector="G" result="db" />
      <feColorMatrix in="db" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
      <feBlend in="r" in2="g" mode="screen" result="rg" />
      <feBlend in="rg" in2="b" mode="screen" />
    </filter>`;
  document.body.append(svg);
  const feImage = svg.querySelector('feImage');

  let size = '';
  const refresh = () => {
    const width = Math.round(nav.offsetWidth);
    const height = Math.round(nav.offsetHeight);
    if (!width || !height || size === `${width}x${height}`) return;
    size = `${width}x${height}`;
    feImage.setAttribute('width', String(width));
    feImage.setAttribute('height', String(height));
    feImage.setAttribute('href', displacementMap(width, height, Math.min(22, height * 0.42)));
  };
  refresh();
  new ResizeObserver(refresh).observe(nav);
  nav.style.setProperty('--liquid', `url(#${id})`);
  nav.classList.add('is-liquid');

  // ponto de luz que segue o mouse por cima do vidro
  nav.addEventListener('pointermove', (event) => {
    const box = nav.getBoundingClientRect();
    nav.style.setProperty('--glass-x', `${event.clientX - box.left}px`);
    nav.style.setProperty('--glass-y', `${event.clientY - box.top}px`);
    nav.classList.add('is-lit');
  });
  nav.addEventListener('pointerleave', () => nav.classList.remove('is-lit'));
}
