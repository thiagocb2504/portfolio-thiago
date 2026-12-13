/* =========================
   TOUR GUIADO
   O botão "Tour de 1 min" (e o comando tour do terminal) rola o site sozinho pelas partes
   principais, com uma legenda curta em cada uma: a estrada da carreira, o projeto atual,
   a órbita com um objeto fazendo o gesto, o teclado da Stack, a formação e o cofre abrindo.
   Qualquer rolagem, toque ou tecla da pessoa para o tour na hora.
========================= */

const EN = document.documentElement.lang === 'en';
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s);

const T = EN
  ? {
      label: 'Guided tour', stop: 'Stop', done: 'End of the tour. Feel free to explore.',
      steps: [
        'Thiago Brito, full-stack developer: APIs, security and, now, computer vision.',
        'Experience: the camera drives down the road, INSS → FI Group → CDS.',
        'At work: a computer vision project. The squat figure illustrates pose estimation.',
        'Projects: each 3D object turns to the cursor and plays a gesture when clicked.',
        'Stack: each key shows where I used that technology.',
        'Education: Systems Analysis and Development, plus 216 hours of courses.',
        'Résumé: the safe opens as you scroll, and the PDF is one click away.',
        'Liked it? Pick a channel and let\'s talk.'
      ]
    }
  : {
      label: 'Tour guiado', stop: 'Parar', done: 'Fim do tour. Fique à vontade para explorar.',
      steps: [
        'Thiago Brito, dev fullstack: APIs, segurança e, agora, visão computacional.',
        'Experiência: a câmera percorre a estrada, INSS → FI Group → CDS.',
        'No trabalho: um projeto de visão computacional. O boneco ilustra a estimativa de pose.',
        'Projetos: cada objeto 3D se vira para o cursor e faz um gesto ao ser clicado.',
        'Stack: cada tecla mostra onde usei a tecnologia.',
        'Formação: Análise e Desenvolvimento de Sistemas e 216 horas de cursos.',
        'Currículo: o cofre abre com a rolagem, e o PDF fica a um clique.',
        'Gostou? É só escolher o canal.'
      ]
    };

let running = null; // { stopped }

const wait = (ms, run) => new Promise((resolve) => {
  const t = setTimeout(resolve, ms);
  run.timers.push(t);
});

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** rola até y em ms; os efeitos que dependem da rolagem (estrada, cofre) acompanham */
function scrollTo(y, ms, run) {
  const from = window.scrollY;
  const to = Math.max(0, Math.min(y, document.documentElement.scrollHeight - window.innerHeight));
  if (reduced || ms <= 0) {
    window.scrollTo({ top: to, behavior: 'instant' });
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const start = performance.now();
    const step = (now) => {
      if (run.stopped) return resolve();
      const t = Math.min(1, (now - start) / ms);
      window.scrollTo({ top: from + (to - from) * ease(t), behavior: 'instant' });
      if (t < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

const topOf = (el) => (el ? el.getBoundingClientRect().top + window.scrollY : 0);
const centerOf = (el) => (el ? topOf(el) + el.offsetHeight / 2 - window.innerHeight / 2 : 0);

function bar() {
  const el = document.createElement('div');
  el.className = 'tour-bar';
  el.setAttribute('role', 'region');
  el.setAttribute('aria-label', T.label);
  el.innerHTML = `
    <span class="tour-progress" aria-hidden="true"><span></span></span>
    <p class="tour-caption" aria-live="polite"></p>
    <button type="button" class="tour-stop mono">${T.stop} <kbd>Esc</kbd></button>`;
  document.body.append(el);
  return el;
}

async function play() {
  if (running) return;
  const run = { stopped: false, timers: [] };
  running = run;
  const ui = bar();
  const caption = ui.querySelector('.tour-caption');
  const progress = ui.querySelector('.tour-progress span');
  document.documentElement.classList.add('is-touring');

  const stop = (finished) => {
    if (run.stopped) return;
    run.stopped = true;
    run.timers.forEach(clearTimeout);
    ['wheel', 'touchstart', 'keydown'].forEach((t) => window.removeEventListener(t, interrupt, true));
    document.documentElement.classList.remove('is-touring');
    if (finished) {
      caption.textContent = T.done;
      setTimeout(() => ui.remove(), 2600);
    } else {
      ui.remove();
    }
    running = null;
  };
  // a pessoa assumiu: o tour para
  const interrupt = (e) => {
    if (e.type === 'keydown' && ['Tab', 'Shift'].includes(e.key)) return;
    stop(false);
  };
  ['wheel', 'touchstart', 'keydown'].forEach((t) => window.addEventListener(t, interrupt, { capture: true, passive: true }));
  ui.querySelector('.tour-stop').addEventListener('click', () => stop(false));

  const say = (i) => {
    caption.textContent = T.steps[i];
    progress.style.transform = `scaleX(${(i + 1) / T.steps.length})`;
  };
  const go = (fn) => (run.stopped ? Promise.resolve() : fn());

  // 1. topo: as etiquetas passam uma a uma
  say(0);
  await go(() => scrollTo(0, 900, run));
  for (const tag of document.querySelectorAll('.intro-tag')) {
    if (run.stopped) return;
    tag.click();
    await wait(900, run);
  }

  // 2. a estrada da carreira, do começo ao fim
  const career = $('.career');
  if (career && !run.stopped) {
    say(1);
    await go(() => scrollTo(topOf(career), 1200, run));
    const travel = career.offsetHeight - window.innerHeight;
    await go(() => scrollTo(topOf(career) + travel * 0.93, 7000, run));
    await go(() => wait(800, run));
  }

  // 3. o projeto atual
  if (!run.stopped) {
    say(2);
    await go(() => scrollTo(centerOf($('#visao')), 1200, run));
    await go(() => wait(3200, run));
  }

  // 4. a órbita, com dois objetos fazendo o gesto
  if (!run.stopped) {
    say(3);
    await go(() => scrollTo(centerOf($('.projects-orbit') || $('#projetos')), 1100, run));
    await go(() => wait(500, run));
    for (const i of [7, 0]) {
      if (run.stopped) return;
      document.dispatchEvent(new CustomEvent('tour:gesture', { detail: { index: i } }));
      await wait(1500, run);
    }
  }

  // 5. o teclado: algumas teclas acendem e mostram onde foram usadas
  if (!run.stopped && $('.kb:not([hidden])')) {
    say(4);
    await go(() => scrollTo(centerOf($('.kb')), 1100, run));
    for (const key of ['java', 'python', 'react', 'flutter']) {
      if (run.stopped) return;
      $(`.kb-key[data-key="${key}"]`)?.dispatchEvent(new MouseEvent('mouseenter'));
      await wait(950, run);
    }
  }

  // 6. formação
  if (!run.stopped) {
    say(5);
    await go(() => scrollTo(topOf($('#formacao')) + 40, 1200, run));
    await go(() => wait(3000, run));
  }

  // 7. o cofre abrindo
  const vault = $('#cofre');
  if (vault && !run.stopped) {
    say(6);
    await go(() => scrollTo(topOf(vault), 1000, run));
    const travel = vault.offsetHeight - window.innerHeight;
    await go(() => scrollTo(topOf(vault) + Math.max(0, travel) * 0.9, 4200, run));
    await go(() => wait(1500, run));
  }

  // 8. contato
  if (!run.stopped) {
    say(7);
    await go(() => scrollTo(topOf($('#contato')) - 80, 1100, run));
    await go(() => wait(3000, run));
  }
  stop(true);
}

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-tour]')) play();
});
document.addEventListener('tour:start', play);
