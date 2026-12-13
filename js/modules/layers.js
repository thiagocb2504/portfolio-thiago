/* =========================
   ARQUITETURA EM CAMADAS
   No estudo de caso do Cadastro de Usuário, uma requisição POST /usuario desce pelo
   controller, pelo service e pelo repository até o banco H2 conforme a janela rola.
   São 36 quadros renderizados no Blender (tools/3d/render.py, projeto "arquitetura").

   A janela de projeto é montada de novo a cada abertura, então a figura é procurada na
   rolagem. Com movimento reduzido, fica a imagem final, com todas as camadas acesas.
========================= */

import { createSpriteScrub } from '../components/sprite-scrub.js';

const dialog = document.querySelector('#project-dialog');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const EN = document.documentElement.lang === 'en';
const FRAMES = 36;

// o que a legenda diz em cada trecho (quadro até o qual vale cada texto)
const STEPS = EN
  ? [[3, 'POST /usuario: scroll to send the request'], [9, 'Controller: takes the HTTP request'], [15, 'Service: applies the rules (unique e-mail)'], [22, 'Repository: saves it with JPA'], [35, 'H2: user stored']]
  : [[3, 'POST /usuario: role para mandar a requisição'], [9, 'Controller: recebe o HTTP'], [15, 'Service: aplica a regra (e-mail único)'], [22, 'Repository: salva com JPA'], [35, 'H2: usuário gravado']];

const scrubs = new WeakMap();

function setup(figure) {
  const stage = figure.querySelector('.layers-stage');
  const poster = figure.querySelector('.layers-poster');
  const base = poster.getAttribute('src').replace('arquitetura-fim.webp', '');
  poster.src = `${base}arquitetura-inicio.webp`;
  const scrub = createSpriteScrub(stage, { src: `${base}arquitetura-sprite.webp`, frames: FRAMES, cols: 6 });
  scrub.load();
  const state = { scrub, caption: figure.querySelector('.layers-caption'), last: -1 };
  scrubs.set(figure, state);
  return state;
}

function update() {
  const figure = dialog.querySelector('.layers');
  if (!figure) return;
  const state = scrubs.get(figure) || setup(figure);
  const d = dialog.getBoundingClientRect();
  const r = figure.getBoundingClientRect();
  // pelo centro da figura: 0 com ele a 90% da altura da janela, 1 com ele a 35%,
  // para a requisição descer enquanto a figura está inteira à vista
  const center = r.top + r.height / 2;
  const start = d.top + d.height * 0.9;
  const end = d.top + d.height * 0.35;
  const frame = state.scrub.set((start - center) / (start - end));
  if (frame === state.last) return;
  state.last = frame;
  state.caption.textContent = STEPS.find(([upTo]) => frame <= upTo)[1];
}

if (dialog && !reduced) {
  let raf = 0;
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(() => {
      raf = 0;
      update();
    });
  };
  dialog.addEventListener('scroll', onScroll, { passive: true });
  // ao abrir a janela, a figura já pode estar à vista
  new MutationObserver(() => {
    if (dialog.open) onScroll();
  }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
}
