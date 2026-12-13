/* =========================
   COFRE DO CURRÍCULO
   Rolando pela seção, o segredo gira, a manivela vira e a porta abre, mostrando o
   currículo lá dentro. Os 48 quadros foram renderizados no Blender (tools/3d/render.py).

   Sem JavaScript ou com movimento reduzido, a seção é normal e mostra o cofre já aberto;
   o link do PDF funciona sempre.
========================= */

import { createSpriteScrub } from '../components/sprite-scrub.js';

const section = document.querySelector('#cofre');
const stage = section?.querySelector('.vault-stage');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const EN = document.documentElement.lang === 'en';

// o que o letreiro diz em cada trecho da animação (quadro até o qual vale cada texto)
const STATUS = EN
  ? [[3, 'Scroll to open the safe'], [15, 'Turning the dial'], [21, 'Unlocking'], [46, 'Opening'], [47, 'Open. Help yourself']]
  : [[3, 'Role para abrir o cofre'], [15, 'Girando o segredo'], [21, 'Destravando'], [46, 'Abrindo'], [47, 'Aberto. Pode levar']];

if (section && stage && !reduced) {
  const base = stage.querySelector('.vault-poster').getAttribute('src').replace('cofre-aberto.webp', '');
  const poster = stage.querySelector('.vault-poster');
  // enquanto a sprite não chega, mostra o cofre fechado
  poster.src = `${base}cofre-fechado.webp`;
  poster.alt = EN ? 'Closed safe with CV written on the door' : 'Cofre fechado, com CV escrito na porta';

  const frames = 48;
  const scrub = createSpriteScrub(stage, { src: `${base}cofre-sprite.webp`, frames, cols: 8 });
  const statusText = section.querySelector('.vault-status-text');
  section.classList.add('is-scrubbing');

  let raf = 0;
  let lastFrame = -1;

  function update() {
    raf = 0;
    const r = section.getBoundingClientRect();
    const travel = r.height - window.innerHeight;
    const p = travel > 0 ? -r.top / travel : 0;
    // a porta termina de abrir aos 85% da seção; o resto da rolagem fica com o cofre aberto
    const frame = scrub.set(p / 0.85);
    if (frame === lastFrame) return;
    lastFrame = frame;
    section.dataset.state = frame === 0 ? 'closed' : frame === frames - 1 ? 'open' : 'opening';
    const text = STATUS.find(([upTo]) => frame <= upTo)[1];
    if (statusText.textContent !== text) statusText.textContent = text;
  }

  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };

  // só escuta a rolagem com a seção perto da tela; a sprite baixa um pouco antes
  const io = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      scrub.load();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      onScroll();
    } else {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    }
  }, { rootMargin: '600px 0px' });
  io.observe(section);
}
