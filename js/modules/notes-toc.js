/* =========================
   ÍNDICE DA PÁGINA "COMO FIZ ESTE SITE"
   Marca no índice a seção que está no meio da tela.
========================= */

const links = [...document.querySelectorAll('.notes-toc a')];
const byId = new Map(links.map((link) => [link.hash.slice(1), link]));

const spy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    links.forEach((link) => link.removeAttribute('aria-current'));
    const link = byId.get(entry.target.id);
    if (!link) return;
    link.setAttribute('aria-current', 'true');
    // no celular o índice rola para o lado: mantém o item marcado à vista
    // (só rola a lista; scrollIntoView também moveria a página)
    const list = link.closest('ol');
    if (list.scrollWidth > list.clientWidth) {
      const offset = link.getBoundingClientRect().left - list.getBoundingClientRect().left;
      list.scrollTo({ left: list.scrollLeft + offset - (list.clientWidth - link.offsetWidth) / 2, behavior: 'smooth' });
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

document.querySelectorAll('.nsec[id]').forEach((section) => spy.observe(section));
