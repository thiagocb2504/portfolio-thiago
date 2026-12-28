/* o resumo para recrutadores do site anterior: hoje quem cumpre esse papel é o currículo */
if (location.hash === '#resumo') location.replace(document.querySelector('.barra a[href*="curriculo/"], .barra a[href*="resume/"]').href);

/* ---- contagem de visitas no GoatCounter: sem cookies e sem dados pessoais, só no endereço público ----
   Os nomes dos eventos são os mesmos das versões anteriores, para o histórico continuar. */
if (location.origin === 'https://thiagobrito.is-a.dev') {
  const queue = [];
  const send = (path, title, event = true) => {
    const hit = { path, title, event };
    if (window.goatcounter.count) window.goatcounter.count(hit);
    else queue.push(hit);
  };
  window.goatcounter = { no_onload: true };
  const counter = document.createElement('script');
  counter.async = true;
  counter.src = 'https://gc.zgo.at/count.js';
  counter.dataset.goatcounter = 'https://thiagobrito.goatcounter.com/count';
  counter.addEventListener('load', () => queue.splice(0).forEach((hit) => window.goatcounter.count(hit)));
  document.head.append(counter);
  send(location.pathname.replace(/\/?$/, '/'), document.title, false);

  const clicks = [
    ['CV-Thiago-Brito', 'clique/curriculo-padrao-baixar', 'Currículo padrão baixado'],
    ['.pdf', 'clique/curriculo-baixar', 'Currículo baixado'],
    ['mailto:', 'clique/email', 'E-mail'],
    ['wa.me', 'clique/whatsapp', 'WhatsApp'],
    ['linkedin.com', 'clique/linkedin', 'LinkedIn'],
    ['onrender.com', 'clique/api-ao-vivo', 'API de Cadastro ao vivo'],
    ['github.io/sistema-pagamentos', 'clique/demo-pagamentos', 'Demo do Sistema de Pagamentos'],
    ['github.io/ponto-eletronico', 'clique/demo-ponto', 'Demo do Ponto Eletrônico'],
    ['perfumai.', 'clique/perfumaria-3d', 'Site da Perfumaria 3D'],
    ['vinivinhos.com.br', 'clique/vinivinhos', 'Site da Vini Vinhos'],
    ['github.io/doces-da-manu-3d', 'clique/doces-da-manu-3d', 'Site Doces da Manu em 3D'],
    ['github.io/doces-da-manu', 'clique/doces-da-manu', 'Site Doces da Manu'],
  ];
  document.addEventListener('click', ({ target }) => {
    const href = target.closest?.('a')?.getAttribute('href') ?? '';
    const known = clicks.find(([part]) => href.includes(part));
    if (known) send(known[1], known[2]);
    else if (href.includes('github.com')) send(`clique/github${href.replace(/^.*github\.com/, '')}`, `GitHub: ${href}`);
  });
  document.addEventListener('submit', () => send('clique/email', 'E-mail'));
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const all = (selector) => [...document.querySelectorAll(selector)];

/* ---- índice: a foto acompanha o projeto apontado ---- */
const previews = all('.previa img');
all('.indice a').forEach((row, i) => {
  const show = () => previews.forEach((image, j) => image.toggleAttribute('data-ativa', i === j));
  row.addEventListener('pointerenter', show);
  row.addEventListener('focus', show);
});

/* ---- formulário: abre o e-mail do visitante. O endereço não vai em `action`, que o Chrome trataria como envio inseguro ---- */
document.querySelector('.contato form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const { dataset, elements } = event.target;
  location.href = `mailto:${dataset.para}?subject=${encodeURIComponent(elements.subject.value.trim())}&body=${encodeURIComponent(elements.body.value.trim().replaceAll('\n', '\r\n'))}`;
});

/* ---- barra: a aba da seção atual se enche conforme a leitura ---- */
const root = document.documentElement;
const items = all('.barra [data-parte]').map((item) => ({
  item,
  twin: document.querySelector(`.menu li a[href="${item.getAttribute('href')}"]`),
  label: item.dataset.parte,
  id: item.hash.slice(1),
}));
const inHome = document.body.classList.contains('inicio');
const parts = items.map((entry) => ({ ...entry, section: inHome && document.getElementById(entry.id) })).filter(({ section }) => section || !inHome);
const bar = document.querySelector('.barra');
const badge = document.querySelector('.aqui');
const languages = all('.idioma a').map((anchor) => [anchor, anchor.getAttribute('href')]);
let active;
let lastY = scrollY;

function follow() {
  const line = innerHeight * 0.45; // a altura da tela em que a leitura acontece
  const end = root.scrollHeight - innerHeight - scrollY + line; // onde a página acaba, visto daqui
  let current;
  let progress;
  if (inHome) {
    const tops = parts.map(({ section }) => section.getBoundingClientRect().top);
    const finished = scrollY > 0 && end - line < 2; // em tela alta, a última parte não chega até a linha
    const i = finished ? tops.length - 1 : tops.findLastIndex((top) => top <= line);
    current = parts[i];
    const from = tops[i];
    const to = tops[i + 1] ?? end;
    progress = finished ? 1 : (line - from) / (to - from);
  } else {
    current = parts.find(({ item }) => item.hasAttribute('aria-current'));
    progress = scrollY / Math.max(root.scrollHeight - innerHeight, 1);
  }
  root.classList.toggle('passou', scrollY > innerHeight * 0.35);
  // a barra some ao descer e volta ao subir; tremidas de poucos pixels não contam
  if (Math.abs(scrollY - lastY) > 6) {
    root.classList.toggle('some', scrollY > lastY && scrollY > innerHeight * 0.5);
    lastY = scrollY;
  }
  if (current !== active) {
    active = current;
    parts.forEach(({ item, twin }) => [item, twin].forEach((element) => element?.toggleAttribute('aria-current', false)));
    [current?.item, current?.twin].forEach((element) => element?.setAttribute('aria-current', 'true'));
    badge.textContent = badge.dataset.l = current?.label ?? '';
    // trocar de língua continua na mesma parte da página
    if (inHome) languages.forEach(([anchor, href]) => anchor.setAttribute('href', href + (current ? `#${current.id}` : '')));
  }
  bar.style.setProperty('--p', Math.min(Math.max(current ? progress : 0, 0), 1).toFixed(3));
}
let waiting = false;
const schedule = () => {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(() => {
    waiting = false;
    follow();
  });
};
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
follow();

/* ---- lista de projetos: abre com o mouse em "Projetos" ou pela setinha ao lado ---- */
const holder = document.querySelector('.com-lista');
const opener = holder.querySelector('button');
let timer;
const setOpen = (open, delay = 0) => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    bar.classList.toggle('aberto', open);
    opener.setAttribute('aria-expanded', open);
  }, delay);
};
const mouse = (event) => event.pointerType === 'mouse';
holder.addEventListener('pointerenter', (event) => mouse(event) && setOpen(true, 120));
holder.addEventListener('pointerleave', (event) => mouse(event) && setOpen(false, 280)); // dá tempo de chegar à lista na diagonal
opener.addEventListener('click', (event) => setOpen(event.detail && matchMedia('(hover: hover)').matches ? true : !bar.classList.contains('aberto')));
holder.addEventListener('click', (event) => event.target.closest('a') && setOpen(false));
holder.addEventListener('focusout', ({ relatedTarget }) => relatedTarget && !holder.contains(relatedTarget) && setOpen(false));
document.addEventListener('pointerdown', ({ target }) => holder.contains(target) || setOpen(false));
document.addEventListener('keydown', ({ key }) => {
  if (key !== 'Escape' || !bar.classList.contains('aberto')) return;
  if (holder.querySelector('.painel').contains(document.activeElement)) opener.focus();
  setOpen(false);
});

/* ---- menu de tela cheia: escolher uma parte fecha o menu; alargar a janela também ---- */
const menu = document.getElementById('menu');
menu.addEventListener('click', (event) => event.target.closest('a') && menu.hidePopover?.());
matchMedia('(min-width: 1001px)').addEventListener('change', ({ matches }) => matches && menu.matches(':popover-open') && menu.hidePopover());

if (!reduced) {
  root.classList.add('anima');

  /** Conta de zero até o número, sem mexer no texto lido pelo leitor de tela. */
  const count = (element) => {
    const end = Number(element.dataset.conta);
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / 1300, 1);
      element.textContent = Math.round(end * (1 - (1 - t) ** 3));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* cada bloco entra uma vez */
  const reveal = (element) => {
    if (element.classList.contains('visto')) return;
    element.classList.add('visto');
    if (element.dataset.conta) count(element);
  };
  const enterAt = (margin, selector) => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          observer.unobserve(target);
          reveal(target);
        }),
      { rootMargin: `0px 0px -${margin}% 0px` },
    );
    all(selector).forEach((element) => observer.observe(element));
  };
  enterAt(14, '.cartaz, .foto, .regua, .entra, .sobre img');
  enterAt(32, '.ordem, .enche, .recorte'); // estas contam algo: esperam chegar perto do meio

  /* no fim da página não há mais como rolar: o que sobrou perto da borda entra também */
  const atEnd = () => {
    if (innerHeight + scrollY < document.documentElement.scrollHeight - 8) return;
    removeEventListener('scroll', atEnd);
    all('.cartaz, .foto, .regua, .entra, .ordem, .enche, .sobre img, .recorte').forEach(reveal);
  };
  addEventListener('scroll', atEnd, { passive: true });

  /* no meio da tela, a foto ganha cor e o vídeo do projeto toca uma vez */
  const saves = navigator.connection?.saveData === true;
  const play = (photo) => {
    const video = photo.querySelector('video');
    if (!video || saves) return;
    if (!video.src) {
      video.src = video.dataset.src;
      video.addEventListener('playing', () => video.classList.add('tocando'));
      video.addEventListener('ended', () => video.classList.remove('tocando'));
    }
    video.currentTime = 0;
    video.play().catch(() => {}); // recusado (pouca energia): a foto continua no lugar
  };
  const center = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ isIntersecting, target }) => {
        target.classList.toggle('cor', isIntersecting);
        if (isIntersecting) return play(target);
        const video = target.querySelector('video');
        video?.pause();
        video?.classList.remove('tocando');
      }),
    { rootMargin: '-35% 0px -35% 0px' },
  );
  all('.foto').forEach((photo) => {
    center.observe(photo);
    photo.addEventListener('pointerenter', () => {
      if (photo.querySelector('video')?.paused !== false) play(photo);
    });
  });
}
