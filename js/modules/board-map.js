/* =========================
   MAPA DA PÁGINA (PLACA DE CIRCUITO)
   Na lateral direita, em telas largas: cada seção é um chip numa trilha de circuito.
   A trilha acende até onde você rolou, o chip da seção atual brilha, e clicar num chip
   leva até ela. É só um atalho: a navegação do topo continua igual.
========================= */

const EN = document.documentElement.lang === 'en';
const SECTIONS = [
  ['topo', EN ? 'Home' : 'Início'],
  ['experiencia', EN ? 'Experience' : 'Experiência'],
  ['projetos', EN ? 'Projects' : 'Projetos'],
  ['stack', 'Stack'],
  ['formacao', EN ? 'Education' : 'Formação'],
  ['cofre', EN ? 'Résumé' : 'Currículo'],
  ['contato', EN ? 'Contact' : 'Contato']
].filter(([id]) => document.getElementById(id));

if (SECTIONS.length > 2) {
  const nav = document.createElement('nav');
  nav.className = 'board';
  nav.setAttribute('aria-label', EN ? 'Page map' : 'Mapa da página');
  const fill = document.createElement('span');
  fill.className = 'board-fill';
  fill.setAttribute('aria-hidden', 'true');
  const list = document.createElement('ol');

  const chips = SECTIONS.map(([id, label]) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `#${id}`;
    a.className = 'board-chip';
    const name = document.createElement('span');
    name.className = 'board-name mono';
    name.textContent = label;
    a.append(name);
    li.append(a);
    list.append(li);
    return { id, a, el: document.getElementById(id) };
  });

  nav.append(fill, list);
  document.body.append(nav);

  let raf = 0;
  const update = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    fill.style.transform = `scaleY(${Math.min(1, window.scrollY / Math.max(1, max))})`;
    // a seção atual é a última cujo topo já passou de 40% da tela
    let current = chips[0];
    chips.forEach((c) => {
      if (c.el.getBoundingClientRect().top < window.innerHeight * 0.4) current = c;
    });
    chips.forEach((c) => {
      const on = c === current;
      c.a.classList.toggle('is-current', on);
      if (on) c.a.setAttribute('aria-current', 'location');
      else c.a.removeAttribute('aria-current');
    });
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}
