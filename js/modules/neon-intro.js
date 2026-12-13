/* =========================
   ABERTURA EM NEON
   A animação é toda em CSS (some sozinha em ~2 s, mesmo sem JavaScript). Aqui só fica o
   atalho para pular: um clique, uma tecla ou a rolagem encerram a abertura na hora.
========================= */

const intro = document.querySelector('.neon-intro');

if (intro) {
  const skip = () => {
    intro.classList.add('is-skipped');
    off();
  };
  const off = () => {
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((type) => window.removeEventListener(type, skip));
  };
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((type) => window.addEventListener(type, skip, { passive: true }));
  // terminada a animação, sai da página de vez
  intro.addEventListener('animationend', (e) => {
    if (e.target === intro) {
      off();
      intro.remove();
    }
  });
}
