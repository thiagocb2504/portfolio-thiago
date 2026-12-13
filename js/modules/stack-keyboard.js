/* =========================
   STACK COMO TECLADO 3D
   O teclado foi renderizado no Blender em duas versões, apagada e acesa (tools/3d/render.py,
   projeto "teclado"), com a posição de cada tecla em assets/stack/teclado.json. Cada tecla
   vira um botão por cima da imagem apagada; acender é mostrar o recorte dela na acesa.

   As listas da seção Stack são a fonte: cada item tem data-key (a tecla) e data-used (onde
   usei). Sem JavaScript, ou se algo falhar, as listas continuam aparecendo.
========================= */

import { clack, hum } from '../components/sound.js';

const section = document.querySelector('#stack');
const kb = section?.querySelector('.kb');
const EN = document.documentElement.lang === 'en';

const T = EN
  ? { used: 'Where I used it', none: "I know it and study it, but there's no project with it on this site yet.", keys: 'Keys in this row', todos: 'All projects', cds: 'CDS Solutions (internship)', visao: 'Computer vision project', portfolio: 'This portfolio', cursos: 'Courses' }
  : { used: 'Onde usei', none: 'Conheço e estudo, mas ainda não tem projeto com ela aqui no site.', keys: 'Teclas desta linha', todos: 'Todos os projetos', cds: 'CDS Solutions (estágio)', visao: 'Projeto de visão computacional', portfolio: 'Este portfólio', cursos: 'Cursos complementares' };

const LINKS = {
  todos: '#projetos',
  cds: '#experiencia',
  visao: '#visao',
  cursos: '#formacao'
};

function usedItem(token) {
  const li = document.createElement('li');
  const card = document.querySelector(`.pcard[data-project="${token}"]`);
  let el;
  if (card) {
    // projeto: abre a mesma janela de detalhes do card
    el = document.createElement('button');
    el.type = 'button';
    el.textContent = card.querySelector('.pcard-open').textContent.trim();
    el.addEventListener('click', () => card.querySelector('.pcard-open').click());
  } else {
    el = document.createElement('a');
    el.textContent = T[token] ?? token;
    el.href = token === 'portfolio'
      ? document.querySelector('a[href*="como-fiz"], a[href*="how-i-built"]')?.getAttribute('href') || '#'
      : LINKS[token] || '#';
  }
  el.className = 'kb-chip mono';
  li.append(el);
  return li;
}

async function build() {
  const lang = EN ? 'en' : 'pt';
  const data = await fetch('/assets/stack/teclado.json').then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  });

  const stage = kb.querySelector('.kb-stage');
  const base = kb.querySelector('.kb-base');
  const lit = `/assets/stack/teclado-${lang}-aceso.webp`;
  base.src = `/assets/stack/teclado-${lang}-apagado.webp`;
  stage.style.aspectRatio = `${data.width} / ${data.height}`;
  // a versão acesa só é baixada quando a pessoa chega no teclado
  kb.addEventListener('pointerenter', () => { new Image().src = lit; }, { once: true });
  kb.addEventListener('focusin', () => { new Image().src = lit; }, { once: true });

  // o que cada tecla é, a partir das listas
  const info = new Map();
  section.querySelectorAll('.stack-col').forEach((col) => {
    const keys = [...col.querySelectorAll('li[data-key]')];
    info.set(col.dataset.cat, { title: col.querySelector('h3').textContent.trim(), cat: true, members: keys.map((li) => li.dataset.key) });
    keys.forEach((li) => info.set(li.dataset.key, {
      title: li.textContent.trim(),
      used: li.dataset.used.split(/\s+/).filter(Boolean),
      cat: col.dataset.cat
    }));
  });

  const buttons = new Map();
  Object.entries(data.keys).forEach(([id, [x, y, w, h]]) => {
    const item = info.get(id);
    if (!item) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `kb-key${item.cat === true ? ' kb-key--cat' : ''}`;
    button.dataset.key = id;
    button.setAttribute('aria-label', item.title);
    Object.assign(button.style, { left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` });
    const glow = document.createElement('span');
    glow.className = 'kb-lit';
    Object.assign(glow.style, {
      backgroundImage: `url("${lit}")`,
      backgroundSize: `${100 / w}% ${100 / h}%`,
      backgroundPosition: `${(x / (1 - w)) * 100}% ${(y / (1 - h)) * 100}%`
    });
    button.append(glow);
    stage.append(button);
    buttons.set(id, button);
  });

  const title = kb.querySelector('.kb-title');
  const label = kb.querySelector('.kb-label');
  const list = kb.querySelector('.kb-used');
  let pinned = 'cat-backend';

  function show(id) {
    const item = info.get(id);
    if (!item) return;
    const on = item.cat === true ? [id, ...item.members] : [item.cat, id];
    buttons.forEach((b, key) => b.classList.toggle('is-on', on.includes(key)));
    buttons.forEach((b, key) => b.setAttribute('aria-pressed', String(key === pinned)));
    title.textContent = item.title;
    if (item.cat === true) {
      label.textContent = T.keys;
      list.replaceChildren(...item.members.map((key) => {
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'kb-chip mono';
        b.textContent = info.get(key).title;
        b.addEventListener('click', () => pin(key));
        li.append(b);
        return li;
      }));
    } else if (item.used.length) {
      label.textContent = T.used;
      list.replaceChildren(...item.used.map(usedItem));
    } else {
      label.textContent = T.used;
      const li = document.createElement('li');
      li.className = 'kb-none';
      li.textContent = T.none;
      list.replaceChildren(li);
    }
  }

  function pin(id) {
    pinned = id;
    show(id);
  }

  // som: sempre começa desligado (o navegador só libera áudio depois de um clique)
  const soundButton = kb.querySelector('.kb-sound');
  let soundOn = false;
  let heroVisible = false;
  const setSound = (on) => {
    soundOn = on;
    soundButton.setAttribute('aria-pressed', String(on));
    hum(on && heroVisible);
  };
  soundButton.addEventListener('click', () => {
    setSound(!soundOn);
    if (soundOn) clack();
  });
  // o zumbido do neon só toca com o letreiro do topo à vista
  const hero = document.querySelector('.intro');
  if (hero) {
    new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      if (soundOn) hum(heroVisible);
    }).observe(hero);
  }
  let lastClack = 0;
  const tap = () => {
    const now = performance.now();
    if (!soundOn || now - lastClack < 35) return;
    lastClack = now;
    clack();
  };

  buttons.forEach((button, id) => {
    button.addEventListener('mouseenter', tap);
    button.addEventListener('mouseenter', () => show(id));
    button.addEventListener('focus', () => show(id));
    button.addEventListener('mouseleave', () => show(pinned));
    button.addEventListener('blur', () => show(pinned));
    button.addEventListener('click', () => {
      if (!window.matchMedia('(hover: hover)').matches) tap(); // no toque, o som vem no toque
      pin(id);
    });
  });

  pin(pinned);
  kb.hidden = false;
  section.classList.add('has-kb');
}

if (kb) {
  // monta quando o navegador fica livre; a imagem base tem loading="lazy" e o JSON é pequeno
  const start = () => build().catch(() => { /* fica a lista */ });
  if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 2000 });
  else setTimeout(start, 300);
}
