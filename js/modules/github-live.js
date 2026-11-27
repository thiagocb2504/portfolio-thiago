/* =========================
   GITHUB AO VIVO
   Repositórios atualizados por último e os commits dos últimos 30 dias,
   direto da API pública do GitHub (sem servidor). A API permite 60 consultas
   por hora por visitante, então o resultado fica guardado por 30 minutos.
   Se a API falhar, o bloco some e fica só o link "Ver todos no GitHub".
========================= */

const USER = 'thiagocb2504';
const CACHE_KEY = 'gh-live-v2';
const CACHE_MS = 30 * 60 * 1000;
const DAYS = 30;
// o repositório do perfil e forks não são projetos
const SKIP = new Set([USER]);

const block = document.querySelector('.gh-live');
const EN = document.documentElement.lang === 'en';
const LANG_COLORS = {
  Java: '#e76f00', JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572a5',
  C: '#8f8f8f', HTML: '#e34c26', CSS: '#663399'
};

const readCache = () => {
  try {
    const data = JSON.parse(localStorage.getItem(CACHE_KEY));
    return data && Date.now() - data.at < CACHE_MS ? data : null;
  } catch {
    return null;
  }
};

const writeCache = (data) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    /* navegação privada: segue sem guardar */
  }
};

async function load() {
  const cached = readCache();
  if (cached) return cached;
  const get = (path) => fetch(`https://api.github.com${path}`, { headers: { Accept: 'application/vnd.github+json' } })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))));
  const repos = (await get(`/users/${USER}/repos?sort=pushed&per_page=100`))
    .filter((repo) => !repo.fork && !SKIP.has(repo.name));

  // os eventos do GitHub não dizem mais quantos commits cada push tem,
  // então a contagem vem da lista de commits dos repositórios mexidos no período
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const since = new Date(today.getTime() - (DAYS - 1) * 86400000);
  const active = repos.filter((repo) => new Date(repo.pushed_at) >= since);
  const lists = await Promise.all(active.map((repo) =>
    get(`/repos/${USER}/${repo.name}/commits?author=${USER}&since=${since.toISOString()}&per_page=100`).catch(() => [])));
  const days = Array(DAYS).fill(0);
  lists.flat().forEach((item) => {
    const day = new Date(item.commit.author.date);
    day.setHours(0, 0, 0, 0);
    const ago = Math.round((today - day) / 86400000);
    if (ago >= 0 && ago < DAYS) days[DAYS - 1 - ago] += 1;
  });
  const data = {
    at: Date.now(),
    repos: repos
      .slice(0, 6)
      .map((repo) => ({ name: repo.name, url: repo.html_url, lang: repo.language, pushed: repo.pushed_at, desc: repo.description })),
    days
  };
  writeCache(data);
  return data;
}

// "há 2 dias" / "2 days ago"
const relative = (iso) => {
  const rtf = new Intl.RelativeTimeFormat(EN ? 'en' : 'pt-BR', { numeric: 'auto' });
  const diff = (new Date(iso) - Date.now()) / 1000;
  const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [unit, seconds] of units) {
    if (Math.abs(diff) >= seconds) return rtf.format(Math.round(diff / seconds), unit);
  }
  return rtf.format(0, 'minute');
};

// repositórios que não têm card de projeto na página
const EXTRA = {
  'portfolio-thiago': EN
    ? 'This portfolio: plain HTML, CSS and JavaScript, no build step.'
    : 'Este portfólio: HTML, CSS e JavaScript puros, sem etapa de build.'
};

// a descrição que o portfólio já usa para o projeto
const portfolioDesc = (name) => {
  if (EXTRA[name]) return EXTRA[name];
  const template = [...document.querySelectorAll('template[id^="projeto-"]')]
    .find((t) => t.innerHTML.includes(`github.com/${USER}/${name}"`));
  if (!template) return '';
  const card = document.querySelector(`.pcard[data-project="${template.id.replace('projeto-', '')}"]`);
  return card?.querySelector('.pcard-desc')?.textContent.replace(/\s+/g, ' ').trim() || '';
};

function render({ repos, days }) {
  const list = block.querySelector('.gh-repos');
  const chart = block.querySelector('.gh-chart');
  list.replaceChildren(...repos.map((repo) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.className = 'gh-repo';
    a.href = repo.url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.innerHTML = `
      <span class="gh-repo-name mono"></span>
      <span class="gh-repo-desc"></span>
      <span class="gh-repo-meta mono"><i class="gh-dot"></i><span class="gh-lang"></span><span class="gh-when"></span></span>
      <span class="gh-arrow" aria-hidden="true">↗</span>`;
    a.querySelector('.gh-repo-name').textContent = repo.name;
    // o texto do site vem primeiro: é o mais atualizado e está no idioma da página
    a.querySelector('.gh-repo-desc').textContent = portfolioDesc(repo.name) || repo.desc || '';
    a.querySelector('.gh-lang').textContent = repo.lang || '—';
    a.querySelector('.gh-dot').style.background = LANG_COLORS[repo.lang] || '#777';
    a.querySelector('.gh-when').textContent = `${EN ? 'updated' : 'atualizado'} ${relative(repo.pushed)}`;
    li.append(a);
    return li;
  }));

  const max = Math.max(1, ...days);
  const total = days.reduce((sum, n) => sum + n, 0);
  chart.replaceChildren(...days.map((count, index) => {
    const bar = document.createElement('span');
    bar.className = `gh-bar${count ? ' is-on' : ''}`;
    bar.style.setProperty('--h', String(count ? 0.25 + 0.75 * (count / max) : 0.08));
    bar.style.animationDelay = `${index * 18}ms`;
    const ago = DAYS - 1 - index;
    bar.dataset.tip = EN
      ? `${count} commit${count === 1 ? '' : 's'} · ${ago === 0 ? 'today' : `${ago} day${ago === 1 ? '' : 's'} ago`}`
      : `${count} commit${count === 1 ? '' : 's'} · ${ago === 0 ? 'hoje' : `há ${ago} dia${ago === 1 ? '' : 's'}`}`;
    return bar;
  }));
  block.querySelector('.gh-total').textContent = EN
    ? `${total} commit${total === 1 ? '' : 's'} in the last 30 days`
    : `${total} commit${total === 1 ? '' : 's'} nos últimos 30 dias`;
  block.classList.add('is-ready');
}

if (block) {
  // só consulta a API quando o bloco chega perto da tela
  const start = () => load().then(render).catch(() => block.remove());
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      start();
    }, { rootMargin: '600px 0px' });
    near.observe(block);
  } else {
    start();
  }
}
