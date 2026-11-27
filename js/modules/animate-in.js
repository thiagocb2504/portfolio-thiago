/* =========================
   ENTRADA DOS BLOCOS
========================= */

import { createAnimatedContent } from '../components/animated-content.js';

const SETTINGS = {
  distance: 100,
  direction: 'vertical',
  duration: 1.4,
  ease: 'power3.out',
  blur: 0,
  threshold: 0.1
};

// data-animate="stagger": cada filho entra na sua vez; data-animate: o bloco entra inteiro;
// data-animate="fade": só aparece, sem subir, assim que encosta na tela. É para o fim da
// página (rodapé): lá a rolagem acaba antes de o bloco chegar a 90% da tela e,
// deslocado 100px para baixo, ele nunca seria visto
document.querySelectorAll('[data-animate]').forEach((el) => {
  const mode = el.dataset.animate;
  const stagger = mode === 'stagger' ? 0.14 : 0;
  const fade = mode === 'fade' ? { distance: 0, threshold: 0, duration: 0.9 } : {};
  createAnimatedContent(el, { ...SETTINGS, stagger, ...fade });
  el.classList.add('is-animated');
});
