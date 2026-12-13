/* =========================
   CURSOS EM NÚMEROS
   A barra das horas de cursos: um pedaço por curso, do tamanho das horas dele. Passar o
   mouse (ou focar, ou tocar) mostra o nome, a instituição e as horas, e destaca a linha
   do curso na tabela. A tabela abre sozinha quando a seção aparece na rolagem, com as
   linhas entrando uma a uma. Sem JavaScript, ela fica em "Ver os 7 cursos".
========================= */

const block = document.querySelector('.courses');
const bar = block?.querySelector('.hours');

if (bar) {
  const trs = [...block.querySelectorAll('tbody tr')];
  const rows = trs.map((tr) => {
    const [course, place, hours] = [...tr.querySelectorAll('td')].map((td) => td.textContent.replace(/\s+/g, ' ').trim());
    return { course, place, hours: parseFloat(hours) || 0, tr };
  }).filter((r) => r.hours > 0);
  const total = rows.reduce((sum, r) => sum + r.hours, 0);

  const track = document.createElement('div');
  track.className = 'hours-track';
  const label = document.createElement('p');
  label.className = 'hours-label';
  label.setAttribute('aria-live', 'polite');

  const show = (r) => {
    label.replaceChildren();
    const b = document.createElement('b');
    b.textContent = `${r.hours}h`;
    label.append(b, ` ${r.course} · ${r.place}`);
  };

  const segments = rows.map((r, i) => {
    const seg = document.createElement('button');
    seg.type = 'button';
    seg.className = 'hours-seg';
    seg.style.flexGrow = String(r.hours);
    seg.style.setProperty('--shade', String(1 - i * 0.1));
    seg.setAttribute('aria-label', `${r.course}, ${r.place}, ${r.hours}h`);
    const pick = () => {
      segments.forEach((s) => s.classList.toggle('is-on', s === seg));
      rows.forEach((x) => x.tr.classList.toggle('is-on', x === r));
      show(r);
    };
    // e o caminho inverso: passar pela linha da tabela acende o pedaço da barra
    r.tr.addEventListener('mouseenter', pick);
    seg.addEventListener('mouseenter', pick);
    seg.addEventListener('focus', pick);
    seg.addEventListener('click', pick);
    track.append(seg);
    return seg;
  });

  bar.append(track, label);
  bar.hidden = false;
  segments[0].classList.add('is-on');
  rows[0].tr.classList.add('is-on');
  show(rows[0]);

  // a tabela abre sozinha quando a seção chega na tela
  const more = block.querySelector('.courses-more');
  if (more) {
    block.classList.add('is-auto');
    trs.forEach((tr, i) => tr.style.setProperty('--i', String(i)));
    new IntersectionObserver(([entry], io) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      more.open = true;
      block.classList.add('is-revealed');
    }, { threshold: 0.2 }).observe(block);
  }
  bar.dataset.total = String(total);
}
