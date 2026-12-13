/* =========================
   EM ANDAMENTO: VISÃO COMPUTACIONAL
   Liga a demonstração em canvas (js/components/pose-demo.js) e os botões de camada.
   O canvas só é desenhado com JavaScript; sem ele, o texto do bloco continua lá.
========================= */

import { createPoseDemo } from '../components/pose-demo.js';

const figure = document.querySelector('.wip-demo');
const EN = document.documentElement.lang === 'en';

if (figure) {
  const demo = createPoseDemo(figure.querySelector('.pose-canvas'), {
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    labels: EN
      ? { person: 'person', knee: 'knee', reps: 'squats', down: 'going down', up: 'coming up' }
      : { person: 'pessoa', knee: 'joelho', reps: 'agachamentos', down: 'descendo', up: 'subindo' }
  });

  figure.querySelectorAll('.pose-layer').forEach((button) => {
    button.addEventListener('click', () => {
      const on = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(on));
      demo.setLayer(button.dataset.layer, on);
    });
  });
}
