/* =========================
   TOOLTIPS NEON
   Qualquer elemento com data-tip="texto" ganha um balão no estilo do site,
   ao passar o mouse ou focar pelo teclado. Funciona também em elementos que
   se movem (órbita, pasta): o balão acompanha enquanto está aberto.
   Em telas de toque não aparece, porque lá não existe "passar o mouse".
========================= */

const tip = document.createElement('div');
tip.className = 'tip';
tip.id = 'site-tip';
tip.setAttribute('role', 'tooltip');
tip.innerHTML = '<span class="tip-text"></span><span class="tip-arrow" aria-hidden="true"></span>';
document.body.append(tip);

const text = tip.querySelector('.tip-text');
const GAP = 10;
const MARGIN = 8;
let target = null;
let showTimer = 0;
let raf = 0;

const place = () => {
  if (!target || !target.isConnected) {
    hide();
    return;
  }
  const box = target.getBoundingClientRect();
  const width = tip.offsetWidth;
  const height = tip.offsetHeight;
  // acima do elemento; se não couber (ex.: botões do header), vai para baixo
  const below = box.top - height - GAP < MARGIN;
  const top = below ? box.bottom + GAP : box.top - height - GAP;
  const center = box.left + box.width / 2;
  const left = Math.min(window.innerWidth - width - MARGIN, Math.max(MARGIN, center - width / 2));
  tip.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
  tip.style.setProperty('--arrow-x', `${Math.round(center - left)}px`);
  tip.dataset.side = below ? 'below' : 'above';
  raf = requestAnimationFrame(place);
};

function show(el) {
  const label = el.getAttribute('data-tip');
  if (!label) return;
  target = el;
  text.textContent = label;
  el.setAttribute('aria-describedby', tip.id);
  cancelAnimationFrame(raf);
  place();
  tip.classList.add('is-visible');
}

function hide() {
  clearTimeout(showTimer);
  cancelAnimationFrame(raf);
  target?.removeAttribute('aria-describedby');
  target = null;
  tip.classList.remove('is-visible');
}

const schedule = (el) => {
  clearTimeout(showTimer);
  if (target === el) return;
  // um respiro curto evita balões piscando quando o mouse só passa por cima
  showTimer = setTimeout(() => show(el), target ? 0 : 140);
};

document.addEventListener('pointerover', (event) => {
  if (event.pointerType === 'touch') return;
  const el = event.target.closest?.('[data-tip]');
  if (el) schedule(el);
});

document.addEventListener('pointerout', (event) => {
  const el = event.target.closest?.('[data-tip]');
  if (!el || el.contains(event.relatedTarget)) return;
  hide();
});

document.addEventListener('focusin', (event) => {
  const el = event.target.closest?.('[data-tip]');
  if (el && el.matches(':focus-visible')) schedule(el);
});

document.addEventListener('focusout', hide);
document.addEventListener('pointerdown', hide);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') hide();
});
