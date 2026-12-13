/* =========================
   NOTAS DO LIGHTHOUSE NO RODAPÉ
   Um GitHub Action (.github/workflows/lighthouse.yml) mede o site publicado depois de cada
   deploy e grava as notas no branch "lighthouse". Aqui o rodapé lê esse arquivo.
   Se ele ainda não existir ou a busca falhar, o trecho continua escondido.
========================= */

const URL_NOTAS = 'https://raw.githubusercontent.com/thiagocb2504/portfolio-thiago/lighthouse/lighthouse.json';
const CACHE = 'lighthouse-notas';
const EN = document.documentElement.lang === 'en';
const el = document.querySelector('.footer-lh');

const LABELS = EN
  ? { desempenho: 'performance', acessibilidade: 'accessibility', boasPraticas: 'best practices', seo: 'SEO' }
  : { desempenho: 'desempenho', acessibilidade: 'acessibilidade', boasPraticas: 'boas práticas', seo: 'SEO' };

export function render(target, data) {
  const when = new Date(data.medidoEm).toLocaleDateString(EN ? 'en-US' : 'pt-BR', { day: '2-digit', month: 'short' });
  const lead = document.createElement('span');
  lead.className = 'footer-lh-lead';
  lead.textContent = EN ? 'Lighthouse on mobile, last deploy' : 'Lighthouse no celular, último deploy';
  const scores = Object.entries(LABELS).map(([key, label]) => {
    const item = document.createElement('span');
    const n = document.createElement('b');
    n.textContent = data.notas[key];
    item.append(n, ` ${label}`);
    return item;
  });
  const date = document.createElement('span');
  date.className = 'footer-lh-date';
  date.textContent = when;
  target.replaceChildren(lead, ...scores, date);
  target.title = `commit ${data.commit}`;
  target.hidden = false;
}

async function load() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE) || 'null');
    if (cached && Date.now() - cached.at < 30 * 60 * 1000) return cached.data;
  } catch { /* sem sessionStorage: busca de novo */ }
  const response = await fetch(URL_NOTAS, { cache: 'no-cache' });
  if (!response.ok) throw new Error(String(response.status));
  const data = await response.json();
  try {
    sessionStorage.setItem(CACHE, JSON.stringify({ at: Date.now(), data }));
  } catch { /* tudo bem não guardar */ }
  return data;
}

if (el) {
  // o rodapé é a última coisa da página: busca só quando ele chega perto da tela
  const io = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    io.disconnect();
    load().then((data) => render(el, data)).catch(() => {});
  }, { rootMargin: '400px 0px' });
  io.observe(el);
}
