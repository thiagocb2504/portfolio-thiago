/* =========================
   ETIQUETAS DO TOPO
   Dev Fullstack · APIs · Segurança · Visão computacional: um clique (ou passar o mouse,
   no computador) mostra a linha de detalhe daquela área. Sempre há uma aberta, então a
   informação principal nunca some. Sem JavaScript, todas as linhas aparecem em lista.
========================= */

const list = document.querySelector('.intro-tags');

if (list) {
  const items = [...list.querySelectorAll(':scope > li')];
  const buttons = items.map((li) => li.querySelector('.intro-tag'));
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const select = (index) => {
    items.forEach((li, i) => {
      li.classList.toggle('is-active', i === index);
      buttons[i].setAttribute('aria-expanded', String(i === index));
    });
  };

  list.classList.add('is-interactive');
  select(Math.max(0, buttons.findIndex((b) => b.getAttribute('aria-expanded') === 'true')));

  buttons.forEach((button, i) => {
    button.addEventListener('click', () => select(i));
    if (finePointer) button.addEventListener('mouseenter', () => select(i));
    // setas do teclado passam de uma etiqueta para a outra
    button.addEventListener('keydown', (event) => {
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      const next = (i + step + buttons.length) % buttons.length;
      buttons[next].focus();
      select(next);
    });
  });
}
