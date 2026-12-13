/* =========================
   "MAIS…" QUE SE MOSTRA
   Ao abrir um <details> ("Mais sobre mim", "Mais 5 atividades"...), a tela rola o
   suficiente para o conteúdo que apareceu ficar à vista, sem tirar o próprio botão do
   lugar mais do que o necessário. Dentro de algo que rola por conta própria (o cartão da
   estrada da carreira), quem rola é esse elemento, não a página: assim a estrada não anda.
========================= */

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const HEADER = 92; // altura do cabeçalho fixo, com folga

/** o ancestral mais próximo que rola sozinho; sem nenhum, a página */
function scroller(el) {
  for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight) return node;
  }
  return null;
}

function reveal(details) {
  const summary = details.querySelector('summary');
  const box = scroller(details);
  const d = details.getBoundingClientRect();
  const s = summary.getBoundingClientRect();
  const behavior = reduced ? 'auto' : 'smooth';

  if (box) {
    const b = box.getBoundingClientRect();
    // o fim do conteúdo aberto vai até o fim do cartão, sem o botão sumir pelo topo
    const need = d.bottom - b.bottom + 16;
    const room = s.top - b.top - 8;
    const by = Math.min(need, room);
    if (by > 0) box.scrollBy({ top: by, behavior });
    return;
  }

  const need = d.bottom - window.innerHeight + 24;
  const room = s.top - HEADER - 12;
  const by = Math.min(need, room);
  if (by > 0) window.scrollBy({ top: by, behavior });
}

// só quando a pessoa abre (os cursos abrem sozinhos na rolagem e não devem puxar a tela)
document.addEventListener('click', (event) => {
  const summary = event.target.closest('summary');
  const details = summary?.parentElement;
  if (!details || details.tagName !== 'DETAILS' || details.open) return;
  // o navegador abre o <details> depois do clique: espera o conteúdo ter tamanho
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (details.open) reveal(details);
  }));
});
