/* =========================
   JANELA DE PROJETO: RESUMO, OBJETO 3D E ABAS
   A cada abertura da janela (main.js monta o conteúdo a partir do <template>):
   - o objeto 3D do projeto aparece grande no topo e gira quando você arrasta
     (as mesmas sprites da órbita, tools/3d/);
   - logo abaixo do título, um resumo em etiquetas: situação e stack principal;
   - "O problema / As decisões / O resultado" viram abas, em vez de três blocos seguidos.
   Sem JavaScript o conteúdo é o mesmo, só que todo aberto.
========================= */

const dialog = document.querySelector('#project-dialog');
const content = dialog?.querySelector('.pdialog-content');
const EN = document.documentElement.lang === 'en';
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const COLS = 11;
const ROWS = 3;

/* ---------- objeto 3D que gira arrastando ---------- */
function spinner(card) {
  const base = card.dataset.orbitCover;
  if (!base) return null;
  const wrap = document.createElement('div');
  wrap.className = 'pd3d';
  wrap.setAttribute('role', 'img');
  wrap.setAttribute('aria-label', EN ? '3D object of the project. Drag to turn it.' : 'Objeto 3D do projeto. Arraste para girar.');
  const sprite = document.createElement('div');
  sprite.className = 'pd3d-sprite';
  sprite.style.backgroundImage = `url("${base}.webp")`;
  sprite.style.backgroundSize = 'cover';
  const hint = document.createElement('p');
  hint.className = 'pd3d-hint mono';
  hint.textContent = EN ? '↔ drag to turn' : '↔ arraste para girar';
  wrap.append(sprite, hint);

  let x = 0;
  let y = 0;
  let drag = null;
  let idle = !reduced;
  let raf = 0;
  const img = new Image();
  img.onload = () => {
    sprite.style.backgroundImage = `url("${base}-sprite.webp")`;
    sprite.style.backgroundSize = `${COLS * 100}% ${ROWS * 100}%`;
    draw();
    if (idle) raf = requestAnimationFrame(sway);
  };
  img.src = `${base}-sprite.webp`;

  function draw() {
    const col = Math.round(((x + 1) / 2) * (COLS - 1));
    const row = Math.round(((y + 1) / 2) * (ROWS - 1));
    sprite.style.backgroundPosition = `${(col / (COLS - 1)) * 100}% ${(row / (ROWS - 1)) * 100}%`;
  }

  // até a pessoa mexer, o objeto balança devagar para mostrar que gira
  function sway(t) {
    if (!idle || !dialog.open) return;
    x = Math.sin(t / 900) * 0.6;
    draw();
    raf = requestAnimationFrame(sway);
  }

  wrap.addEventListener('pointerdown', (e) => {
    idle = false;
    cancelAnimationFrame(raf);
    drag = { px: e.clientX, py: e.clientY, x, y };
    wrap.setPointerCapture(e.pointerId);
    wrap.classList.add('is-dragging');
  });
  wrap.addEventListener('pointermove', (e) => {
    if (!drag || !sprite.style.backgroundSize.includes('%')) return;
    x = Math.max(-1, Math.min(1, drag.x + (e.clientX - drag.px) / 140));
    y = Math.max(-1, Math.min(1, drag.y + (e.clientY - drag.py) / 120));
    draw();
  });
  const end = () => {
    drag = null;
    wrap.classList.remove('is-dragging');
  };
  wrap.addEventListener('pointerup', end);
  wrap.addEventListener('pointercancel', end);
  // teclado: setas giram também
  wrap.tabIndex = 0;
  wrap.addEventListener('keydown', (e) => {
    const dx = e.key === 'ArrowRight' ? 0.2 : e.key === 'ArrowLeft' ? -0.2 : 0;
    const dy = e.key === 'ArrowDown' ? 0.5 : e.key === 'ArrowUp' ? -0.5 : 0;
    if (!dx && !dy) return;
    e.preventDefault();
    idle = false;
    x = Math.max(-1, Math.min(1, x + dx));
    y = Math.max(-1, Math.min(1, y + dy));
    draw();
  });
  return wrap;
}

/* ---------- resumo em etiquetas ---------- */
function summary(card) {
  const ul = document.createElement('ul');
  ul.className = 'pd-summary';
  const add = (text, accent) => {
    const li = document.createElement('li');
    li.className = `mono${accent ? ' is-accent' : ''}`;
    li.textContent = text;
    ul.append(li);
  };
  const badge = card.querySelector('.pcard-badge');
  if (badge) add(badge.textContent.trim(), true);
  const stack = content.querySelector('.pdialog-facts p')?.textContent.split('·').map((s) => s.trim()).filter(Boolean);
  stack?.slice(0, 4).forEach((item) => add(item));
  return ul.childElementCount ? ul : null;
}

/* ---------- estudo de caso em abas ---------- */
function tabs(caseEl) {
  const steps = [...caseEl.querySelectorAll(':scope > .case-step')];
  if (steps.length < 2) return;
  const list = document.createElement('div');
  list.className = 'case-tabs';
  list.setAttribute('role', 'tablist');
  const buttons = steps.map((step, i) => {
    const label = step.querySelector('.case-label');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'case-tab mono';
    b.setAttribute('role', 'tab');
    b.id = `case-tab-${i}`;
    b.setAttribute('aria-controls', `case-panel-${i}`);
    b.innerHTML = label.innerHTML; // "<span>01</span>O problema"
    step.id = `case-panel-${i}`;
    step.setAttribute('role', 'tabpanel');
    step.setAttribute('aria-labelledby', b.id);
    label.hidden = true; // o título vira a aba
    list.append(b);
    return b;
  });
  const select = (index, focus) => {
    buttons.forEach((b, i) => {
      const on = i === index;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      steps[i].hidden = !on;
    });
    if (focus) buttons[index].focus();
  };
  buttons.forEach((b, i) => {
    b.addEventListener('click', () => select(i));
    b.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (step) {
        e.preventDefault();
        select((i + step + buttons.length) % buttons.length, true);
      }
    });
  });
  caseEl.prepend(list);
  caseEl.classList.add('has-tabs');
  select(0);
}

function enhance() {
  const name = location.hash.startsWith('#projeto-') ? location.hash.slice(9) : null;
  const card = name && document.querySelector(`.pcard[data-project="${CSS.escape(name)}"]`);
  if (!card || content.querySelector('.pd-head')) return;
  const title = content.querySelector('#pdialog-title');
  const head = document.createElement('div');
  head.className = 'pd-head';
  title.before(head);
  const text = document.createElement('div');
  text.className = 'pd-head-text';
  const kicker = title.previousElementSibling?.classList.contains('kicker') ? title.previousElementSibling : null;
  if (kicker) text.append(kicker);
  text.append(title);
  const chips = summary(card);
  if (chips) text.append(chips);
  head.append(text);
  const obj = spinner(card);
  if (obj) head.append(obj);
  const caseEl = content.querySelector('.case');
  if (caseEl) tabs(caseEl);
}

if (dialog && content) {
  // o main.js troca o conteúdo e depois abre: reage quando o atributo open aparece
  new MutationObserver(() => {
    if (dialog.open) enhance();
  }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  // link direto (#projeto-...): o main.js pode ter aberto a janela antes deste módulo carregar
  if (dialog.open) enhance();
}
