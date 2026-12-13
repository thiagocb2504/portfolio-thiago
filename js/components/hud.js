/* =========================
   PAINEL DE ENGENHARIA
   Liga e desliga pelo comando hud do terminal. Mostra, ao vivo, os números que a página
   Como fiz conta: quadros por segundo, contextos WebGL ativos, quanto a página já baixou,
   quantas sprites 3D estão carregadas e em que quadro está o cofre.
========================= */

const EN = document.documentElement.lang === 'en';
const T = EN
  ? { title: 'engineering hud', fps: 'fps', webgl: 'WebGL contexts', downloaded: 'downloaded', requests: 'requests', sprites: '3D sprites', vault: 'safe', dom: 'DOM nodes', heap: 'JS heap', scroll: 'scroll', close: 'Close panel', none: 'not loaded', closed: 'closed' }
  : { title: 'painel de engenharia', fps: 'fps', webgl: 'contextos WebGL', downloaded: 'baixado', requests: 'requisições', sprites: 'sprites 3D', vault: 'cofre', dom: 'nós no DOM', heap: 'memória JS', scroll: 'rolagem', close: 'Fechar painel', none: 'não carregou', closed: 'fechado' };

let panel = null;
let raf = 0;
let frames = 0;
let since = 0;

const kb = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(2)} MB` : `${Math.round(bytes / 1024)} KB`);

function build() {
  panel = document.createElement('aside');
  panel.className = 'hud mono';
  panel.setAttribute('aria-label', T.title);
  const head = document.createElement('p');
  head.className = 'hud-head';
  head.textContent = `> ${T.title}`;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'hud-close';
  close.setAttribute('aria-label', T.close);
  close.textContent = '×';
  close.addEventListener('click', () => toggleHud(false));
  head.append(close);
  const list = document.createElement('dl');
  panel.append(head, list);
  document.body.append(panel);
}

function row(label, value) {
  const wrap = document.createElement('div');
  const dt = document.createElement('dt');
  const dd = document.createElement('dd');
  dt.textContent = label;
  dd.textContent = value;
  wrap.append(dt, dd);
  return wrap;
}

function update(fps) {
  const resources = performance.getEntriesByType('resource');
  const nav = performance.getEntriesByType('navigation')[0];
  const bytes = resources.reduce((sum, r) => sum + (r.transferSize || 0), nav ? nav.transferSize || 0 : 0);
  const sprites = resources.filter((r) => /-sprite\.webp/.test(r.name)).length;
  const vault = document.querySelector('#cofre');
  const pos = vault?.querySelector('.sprite-scrub')?.style.backgroundPosition;
  const vaultText = !vault ? T.none : vault.dataset.state ? `${vault.dataset.state}${pos ? ` · ${pos}` : ''}` : T.closed;
  const scrolled = Math.round((window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)) * 100);
  const rows = [
    row(T.fps, String(fps)),
    row(T.webgl, String(window.__hudWebgl ? window.__hudWebgl() : '?')),
    row(T.downloaded, kb(bytes)),
    row(T.requests, String(resources.length + 1)),
    row(T.sprites, `${sprites}/9`),
    row(T.vault, vaultText),
    row(T.dom, String(document.getElementsByTagName('*').length)),
    row(T.scroll, `${scrolled}%`)
  ];
  if (performance.memory) rows.push(row(T.heap, kb(performance.memory.usedJSHeapSize)));
  panel.querySelector('dl').replaceChildren(...rows);
}

function loop(now) {
  frames += 1;
  if (now - since >= 500) {
    update(Math.round((frames * 1000) / (now - since)));
    frames = 0;
    since = now;
  }
  raf = requestAnimationFrame(loop);
}

/** liga ou desliga o painel; devolve true se ficou ligado */
export function toggleHud(force) {
  const on = force ?? !panel;
  if (on && !panel) {
    build();
    since = performance.now();
    frames = 0;
    update('…');
    raf = requestAnimationFrame(loop);
  } else if (!on && panel) {
    cancelAnimationFrame(raf);
    panel.remove();
    panel = null;
  }
  return Boolean(panel);
}
