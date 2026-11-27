/* =========================
   FUNDO DE PARTÍCULAS
========================= */

import { createParticles } from '../components/particles.js';

// fica fixo atrás de todo o conteúdo e não bloqueia cliques
const background = document.createElement('div');
background.className = 'particles-bg';
background.setAttribute('aria-hidden', 'true');
document.body.prepend(background);

// celular ou processador fraco: menos partículas, mesmo visual
const light = window.matchMedia('(max-width: 700px)').matches || (navigator.hardwareConcurrency || 8) <= 4;

const particles = createParticles(background, {
  particleColors: ['#ff0000', '#ff0000', '#ff0000'],
  particleCount: light ? 600 : 1600,
  particleSpread: 10,
  speed: 0.1,
  particleBaseSize: 45,
  glow: 0.6,
  twinkle: 0,
  moveParticlesOnHover: true,
  hoverEffect: 'parallax',
  drift: 'forward',
  driftSpeed: 1.2
});

// sem WebGL2 o fundo continua só com a cor
if (!particles) {
  background.remove();
}
