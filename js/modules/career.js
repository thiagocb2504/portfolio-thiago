/* =========================
   LINHA DO TEMPO 3D DA CARREIRA
   Na Experiência, a rolagem leva a câmera por uma estrada neon com uma parada por emprego:
   INSS → FI Group → CDS Solutions (onde uma IDE mostra o código rolando). São 48 quadros
   renderizados no Blender (tools/3d/render.py, projeto "carreira"). O cartão ao lado mostra
   o emprego em que a câmera está, com o mesmo conteúdo da lista, que continua no HTML.

   Sem JavaScript ou com movimento reduzido, fica a lista, com o circuito em CSS.
========================= */

import { createSpriteScrub } from '../components/sprite-scrub.js';

const section = document.querySelector('#experiencia');
const ledger = section?.querySelector('.ledger');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const FRAMES = 48;
const HOLDS = [8, 24, 40]; // quadro em que a câmera chega em cada parada

function stopFromRow(row) {
  const card = document.createElement('div');
  const when = row.querySelector('.ledger-when');
  const period = when ? [...when.querySelectorAll('span')].map((s) => s.textContent.trim()).join(' – ') : '';
  const p = document.createElement('p');
  p.className = 'career-when mono';
  p.textContent = period;
  card.append(p, row.querySelector('.ledger-what').cloneNode(true), row.querySelector('.ledger-body').cloneNode(true));
  return card;
}

if (section && ledger && !reduced) {
  // a lista vem da mais recente para a mais antiga; a estrada vai da mais antiga para a atual
  const rows = [...ledger.querySelectorAll(':scope > .ledger-row')].reverse();
  const stops = rows.map(stopFromRow);
  const labels = ['INSS', 'FI Group', 'CDS'];

  const wrap = document.createElement('div');
  wrap.className = 'career';
  wrap.innerHTML = `
    <div class="career-sticky">
      <div class="career-stage">
        <img class="career-poster" src="/assets/carreira/carreira-inicio.webp" width="960" height="540" alt="" decoding="async">
      </div>
      <div class="career-side">
        <ol class="career-steps mono"></ol>
        <div class="career-card" aria-live="polite"></div>
      </div>
    </div>`;
  ledger.before(wrap);
  section.classList.add('has-career');

  const stage = wrap.querySelector('.career-stage');
  const cardEl = wrap.querySelector('.career-card');
  const steps = wrap.querySelector('.career-steps');
  const scrub = createSpriteScrub(stage, { src: '/assets/carreira/carreira-sprite.webp', frames: FRAMES, cols: 8 });

  // os marcadores da estrada também levam direto a cada parada
  const dots = labels.map((label, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', () => {
      const r = wrap.getBoundingClientRect();
      const travel = wrap.offsetHeight - window.innerHeight;
      const top = window.scrollY + r.top + (HOLDS[i] / (FRAMES - 1)) * travel * 0.92;
      window.scrollTo({ top, behavior: 'smooth' });
    });
    li.append(b);
    steps.append(li);
    return li;
  });

  // a sombra de "tem mais" aparece só quando o cartão tem rolagem e ainda não chegou ao fim
  const fade = () => {
    const more = cardEl.scrollHeight - cardEl.clientHeight - cardEl.scrollTop > 8;
    cardEl.classList.toggle('has-more', more);
  };
  cardEl.addEventListener('scroll', fade, { passive: true });
  cardEl.addEventListener('toggle', () => requestAnimationFrame(fade), true); // o "Mais 5 atividades"
  window.addEventListener('resize', fade);

  let current = -1;
  const show = (i) => {
    if (i === current) return;
    current = i;
    cardEl.replaceChildren(stops[i].cloneNode(true));
    cardEl.scrollTop = 0;
    requestAnimationFrame(fade);
    cardEl.classList.remove('is-in');
    void cardEl.offsetWidth; // reinicia a animação de entrada
    cardEl.classList.add('is-in');
    dots.forEach((d, j) => {
      d.classList.toggle('is-current', j === i);
      d.classList.toggle('is-past', j < i);
    });
  };

  let raf = 0;
  const update = () => {
    raf = 0;
    const r = wrap.getBoundingClientRect();
    // longe da tela não faz nada; perto dela, a sprite começa a baixar
    if (r.bottom < -600 || r.top > window.innerHeight + 600) return;
    scrub.load();
    const travel = wrap.offsetHeight - window.innerHeight;
    const p = travel > 0 ? -r.top / travel : 0;
    const frame = scrub.set(p / 0.92);
    // a parada vale do meio do caminho anterior até o meio do próximo
    let i = 0;
    HOLDS.forEach((h, j) => {
      if (frame >= h - 8) i = j;
    });
    show(i);
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };

  // ouve a rolagem sempre (no máximo um cálculo por quadro): abrir a página direto em
  // #experiencia nem sempre dispara um IntersectionObserver a tempo
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  show(0);
  onScroll();
}
