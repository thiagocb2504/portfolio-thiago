/* Gera o site em dist/: HTML puro, em português e inglês.
   Os textos vêm de src/data, nas duas línguas.
   Aqui ficam só as frases e as quebras de título que existem por causa deste desenho. */
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { fingerprint, standardFingerprint, mainSkills, resume, weight } from './curriculo.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dist = resolve(here, 'dist');
/** Endereço público, sem barra no fim: canônica, imagem de compartilhamento e sitemap. */
const site = 'https://thiagobrito.is-a.dev';

// o Vite só lê os .ts de src/: o site sai em HTML puro
const server = await createServer({ root: here, configFile: false, resolve: { alias: { '@': resolve(here, 'src') } }, server: { middlewareMode: true, watch: null }, appType: 'custom', logLevel: 'error' });
const load = (path) => server.ssrLoadModule(path);
const { personal } = await load('/src/data/personal.ts');
const { about } = await load('/src/data/about.ts');
const { experience } = await load('/src/data/experience.ts');
const { projects } = await load('/src/data/projects.ts');
const { technologyGroups } = await load('/src/data/technologies.ts');
const { interfaceText } = await load('/src/data/interface.ts');
const { formatMonth } = await load('/src/lib/date.ts');
await server.close();

const widths = JSON.parse(await readFile(resolve(here, 'fontes/anton-larguras.json'), 'utf8'));

/* ---- textos deste desenho ---- */

const words = {
  pt: {
    lang: 'pt-BR', other: 'en', otherName: 'English',
    nav: [['sobre', 'Sobre'], ['projetos', 'Projetos'], ['tecnologias', 'Tecnologias'], ['experiencia', 'Experiência'], ['contato', 'Contato']],
    talk: 'Fale comigo', showProjects: 'Mostrar os projetos', seeResume: 'Ver e baixar em PDF',
    description: 'Portfólio de Thiago Brito, desenvolvedor de software em Brasília.',
    about: ['Sobre mim', 'SOBRE', 'MIM'],
    tech: ['Tecnologias', 'TECNO', 'LOGIAS'], unused: 'Ainda sem projeto aqui',
    experience: 'EXPERIÊNCIA',
    projects: ['Projetos', 'PRO', 'JETOS'], sheet: ['Tipo', 'Feito com', 'Destaque'],
    hours: ['216', 'HORAS'], coursesTitle: 'Cursos concluídos',
    courses: [['Java COMPLETO', 'Udemy', 77], ['Excel, básico ao avançado', 'Fundação Bradesco', 65], ['Bootcamp Itaú: Java com IA', 'DIO', 45], ['Entendendo TypeScript', 'Udemy', 11], ['Java Foundations', 'Oracle', 10], ['Fundamentos de TI', 'Fundação Bradesco', 7], ['Angular v18', 'Kipper Dev', 1]],
    semester: ['4º', 'SEMESTRE', ['ANÁLISE E', 'DESENVOLVIMENTO', 'DE SISTEMAS']],
    creed: [['Gosto de código', 'organizado.'], ['E de terminar', 'o que começo.']],
    contact: ['Contato', 'CON', 'TATO'],
    share: 'Portfolio, em letras vinho sobre creme, ao lado de Thiago Brito em preto e branco',
    code: 'Código', next: 'Próximo projeto', back: 'Todos os projetos', stack: 'Feito com', top: 'Voltar ao topo',
    portrait: 'Thiago Brito, de óculos e camiseta branca, em preto e branco, ao lado de um prédio de concreto',
    mirror: 'Thiago Brito, de óculos e camiseta branca, tirando uma foto num espelho oval de moldura entalhada',
  },
  en: {
    lang: 'en', other: 'pt', otherName: 'Português',
    nav: [['sobre', 'About'], ['projetos', 'Projects'], ['tecnologias', 'Technologies'], ['experiencia', 'Experience'], ['contato', 'Contact']],
    talk: 'Let’s talk', showProjects: 'Show the projects', seeResume: 'View and download PDF',
    description: 'Portfolio of Thiago Brito, a software developer in Brasília, Brazil.',
    about: ['About me', 'ABOUT', 'ME'],
    tech: ['Technologies', 'TECH', 'STACK'], unused: 'No project here yet',
    experience: 'EXPERIENCE',
    projects: ['Projects', 'PRO', 'JECTS'], sheet: ['Type', 'Built with', 'Highlight'],
    hours: ['216', 'HOURS'], coursesTitle: 'Completed courses',
    courses: [['Java COMPLETO', 'Udemy', 77], ['Excel, basic to advanced', 'Fundação Bradesco', 65], ['Itaú Bootcamp: Java with AI', 'DIO', 45], ['Understanding TypeScript', 'Udemy', 11], ['Java Foundations', 'Oracle', 10], ['IT fundamentals', 'Fundação Bradesco', 7], ['Angular v18', 'Kipper Dev', 1]],
    semester: ['4TH', 'SEMESTER', ['SYSTEMS', 'ANALYSIS AND', 'DEVELOPMENT']],
    creed: [['I like', 'organized code.'], ['And finishing', 'what I start.']],
    contact: ['Contact', 'CON', 'TACT'],
    share: 'Portfolio, in dark red letters on cream, next to Thiago Brito in black and white',
    code: 'Code', next: 'Next project', back: 'All projects', stack: 'Built with', top: 'Back to top',
    portrait: 'Thiago Brito, wearing glasses and a white T-shirt, in black and white, next to a concrete building',
    mirror: 'Thiago Brito, wearing glasses and a white T-shirt, taking a photo in an oval mirror with a carved frame',
  },
};

/** Como cada título quebra em linhas. Todas as linhas ocupam a mesma largura. */
const posters = {
  'vini-vinhos': { pt: ['VINI', 'VINHOS'], en: ['VINI', 'VINHOS'] },
  'ponto-eletronico': { pt: ['PONTO', 'ELETRÔNICO'], en: ['TIME', 'CLOCK'] },
  'doces-da-manu': { pt: ['DOCES', 'DA MANU'], en: ['DOCES', 'DA MANU'] },
  'perfumaria-3d': { pt: ['PERFU', 'MARIA 3D'], en: ['3D PER', 'FUMERY'] },
  'sistema-de-pagamentos': { pt: ['PAGA', 'MENTOS'], en: ['PAY', 'MENTS'] },
  'cadastro-de-usuario': { pt: ['CADASTRO', 'DE USUÁRIO'], en: ['USER', 'REGISTRATION'] },
  'cifra-de-cesar': { pt: ['CIFRA', 'DE CÉSAR'], en: ['CAESAR', 'CIPHER'] },
  'banco-malvezzi': { pt: ['BANCO', 'MALVEZZI'], en: ['MALVEZZI', 'BANK'] },
};

/* ---- peças ---- */

const esc = (text) => String(text).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const used = new Set();

/** Uma linha de cartaz: `--em` é a largura dela, e o CSS acha o corpo que preenche a coluna.
    Cada letra vai num <b> com a sua posição, para entrar em sequência. */
function line(text, tag = '', stripes = false) {
  const chars = [...text];
  const em = chars.reduce((sum, char) => {
    if (!(char in widths)) throw new Error(`sem largura para "${char}"`);
    return sum + widths[char];
  }, 0);
  const accent = /[ÁÀÂÃÉÊÍÓÔÕÚ]/.test(text) ? ' acento' : '';
  const letters = chars.map((char, i) => `<b style="--i:${i}"${stripes && i % 2 ? ' class="v"' : ''}>${esc(char)}</b>`).join('');
  return `<span class="linha${accent}${tag}" style="--em:${em.toFixed(3)}">${letters}</span>`;
}
const poster = (label, lines, level = 'h2') =>
  `<${level} class="cartaz"><span class="so-leitor">${esc(label)}</span><span aria-hidden="true">${lines.map((text) => line(text)).join('')}</span></${level}>`;

/** Letras alternando preto e vinho, como no "18 YEARS" da referência. */
const striped = (label, text, level) =>
  `<${level} class="cartaz listrado"><span class="so-leitor">${esc(label)}</span><span aria-hidden="true">${line(text, '', true)}</span></${level}>`;

/** "Gosto de código organizado": as letras começam fora do lugar e se alinham. O sorteio é fixo, para o HTML não mudar a cada geração. */
function scattered(lines) {
  let seed = 7;
  const random = (range) => {
    seed = (seed * 16807) % 2147483647;
    return ((seed / 2147483647) * 2 - 1) * range;
  };
  return lines
    .map((text) => `<span>${[...text].map((char) => `<b style="--x:${random(1.6).toFixed(2)}em;--y:${random(1.3).toFixed(2)}em;--r:${random(70).toFixed(0)}deg">${esc(char)}</b>`).join('')}</span>`)
    .join('');
}

function image(picture, base, sizes, eager = false) {
  const local = (path) => {
    used.add(path);
    return `${base}img/${basename(path)}`;
  };
  const set = picture.srcSet.split(', ').map((entry) => {
    const [path, width] = entry.split(' ');
    return `${local(path)} ${width}`;
  });
  const render = picture.render ? ' class="render"' : '';
  return `<img${render} src="${local(picture.src)}" srcset="${set.join(', ')}" sizes="${sizes}" width="${picture.width}" height="${picture.height}" alt="${esc(picture.alt)}"${eager ? '' : ' loading="lazy"'}>`;
}

/** Gravação curta do projeto em uso, por cima da capa. O endereço só vira `src` na hora de tocar (script.js). */
function video(picture, base) {
  if (!picture.video) return '';
  used.add(picture.video);
  return `<video data-src="${base}img/${basename(picture.video)}" muted playsinline preload="none" tabindex="-1" aria-hidden="true"></video>`;
}

const link = (href, label, extra = '') => `<a href="${esc(href)}"${extra}>${esc(label)}</a>`;
const folder = { pt: 'projetos', en: 'projects' };
const casePath = (locale, slug) => `${folder[locale]}/${slug}/index.html`;

/** Item da barra: as letras rolam quando o mouse passa, e a camada .cheio se preenche conforme a leitura da parte. */
const navItem = (href, label, { current = false, part = label, extra = '' } = {}) =>
  `<a class="item${extra}" href="${href}" data-parte="${esc(part)}"${current ? ' aria-current="true"' : ''}><span class="so-leitor">${esc(label)}</span><span class="rola" aria-hidden="true">${[...label].map((char, i) => `<b data-l="${esc(char)}" style="--i:${i}">${esc(char)}</b>`).join('')}</span><span class="cheio" aria-hidden="true">${esc(label)}</span></a>`;

function navigation(locale, { base, home, otherHref, kind, slug }) {
  const w = words[locale];
  const ui = interfaceText[locale];
  const cv = resume[locale];
  const root = home.replace('index.html', '');
  const anchor = (id) => `${kind === 'inicio' ? '' : home}#${id}`;
  const here = (id) => (kind === 'caso' && id === 'projetos') || (kind === 'curriculo' && id === 'curriculo');
  const brand = `<a class="marca" href="${home}" aria-label="Thiago Brito, ${esc(ui.nav.home)}"><span aria-hidden="true">T<i>hiago </i>B<i>rito</i></span></a>`;
  const language = `<p class="idioma"><span aria-current="true">${locale.toUpperCase()}</span><a href="${otherHref}" hreflang="${words[w.other].lang}" lang="${words[w.other].lang}" aria-label="${w.otherName}">${w.other.toUpperCase()}</a></p>`;

  const contact = w.nav.at(-1);
  const entries = [...w.nav.slice(0, -1).map(([id, label]) => [id, label, anchor(id)]), ['curriculo', cv.title, root + cv.path]];
  const list = `<div class="painel" id="lista-projetos"><ul>${projects[locale].map((project, i) => `<li style="--n:${i}"><a href="${root}${casePath(locale, project.slug)}"${project.slug === slug ? ' aria-current="page"' : ''}>${image(project.images[0], base, '24vw').replace(/alt="[^"]*"/, 'alt=""')}<span class="titulo">${esc(project.title)}</span><span class="tipo">${esc(project.category)}</span></a></li>`).join('')}</ul></div>`;
  const bar = entries.map(([id, label, href]) => {
    const item = navItem(href, label, { current: here(id) });
    if (id !== 'projetos') return item;
    return `<div class="com-lista">${item}<button type="button" aria-expanded="false" aria-controls="lista-projetos" aria-label="${w.showProjects}"></button>${list}</div>`;
  });

  // no menu de tela cheia, todas as linhas têm a mesma largura: a altura da pilha é conhecida aqui
  const rows = [...entries, [...contact, anchor(contact[0])]].map(([id, label, href]) => ({ id, label, href, row: line(label.toUpperCase()) }));
  const height = rows.reduce((sum, { row }) => sum + 0.86 / Number(row.match(/--em:([\d.]+)/)[1]) + 0.03 + (row.includes('acento') ? 0.065 : 0), 0);

  return `<header class="barra">
${brand}
<p class="aqui" aria-hidden="true"></p>
<nav aria-label="${esc(ui.nav.main)}">${bar.join('')}</nav>
${language}
${navItem(anchor(contact[0]), w.talk, { part: contact[1], extra: ' fale' })}
<button class="abre" type="button" popovertarget="menu"><span>${esc(ui.nav.menu)}</span></button>
</header>
<div class="menu" id="menu" popover style="--h:${height.toFixed(2)}">
<div class="topo-menu">${brand}<button class="abre" type="button" popovertarget="menu" popovertargetaction="hide"><span>${esc(ui.nav.close)}</span></button></div>
<nav aria-label="${esc(ui.nav.main)}"><ul>${rows.map(({ id, label, href, row }, i) => `<li style="--n:${i}"><a href="${href}"${here(id) ? ' aria-current="true"' : ''}><span class="so-leitor">${esc(label)}</span><span aria-hidden="true">${row}</span></a></li>`).join('')}</ul></nav>
<div class="pe-menu">${personal[locale].socials.map((item) => link(item.href, item.label)).join('')}${language}</div>
</div>`;
}

/** Quem é, para os buscadores. */
const person = (locale) => `<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Person', name: 'Thiago Brito', url: `${site}/`,
  jobTitle: experience[locale][0].role, worksFor: { '@type': 'Organization', name: 'CDS Solutions', url: 'https://cdssolutions.com.br/' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: locale === 'en' ? 'Catholic University of Brasília' : 'Universidade Católica de Brasília' },
  address: { '@type': 'PostalAddress', addressLocality: 'Brasília', addressRegion: 'DF', addressCountry: 'BR' },
  sameAs: personal[locale].socials.slice(1).map((item) => item.href),
})}</script>`;

/** Endereço, línguas e cartão de compartilhamento. `path` é o caminho da página em cada língua. */
function sharing(locale, { title, description, path, kind }) {
  const w = words[locale];
  const url = (to) => `${site}/${path[to].replace('index.html', '')}`;
  return `<link rel="canonical" href="${url(locale)}">
${['pt', 'en'].map((to) => `<link rel="alternate" hreflang="${words[to].lang}" href="${url(to)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${url('pt')}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${w.lang === 'en' ? 'en_US' : 'pt_BR'}">
<meta property="og:url" content="${url(locale)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${site}/${locale === 'en' ? 'og-en' : 'og'}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(w.share)}">
<meta name="twitter:card" content="summary_large_image">${kind === 'inicio' ? `\n${person(locale)}` : ''}`;
}

/** `path` falta só na 404, que não tem endereço próprio. */
function page(locale, { title, description, base, home, otherHref, path, body, kind, slug }) {
  const w = words[locale];
  return `<!doctype html>
<html lang="${w.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#464646">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
${path ? sharing(locale, { title, description, path, kind }) : '<meta name="robots" content="noindex">'}
<link rel="preload" href="${base}fontes/anton.woff2" as="font" type="font/woff2" crossorigin>
${kind === 'curriculo' ? `<link rel="stylesheet" href="${base}style.css" media="screen">\n<link rel="stylesheet" href="${base}impressao.css" media="print">` : `<link rel="stylesheet" href="${base}style.css">`}
</head>
<body class="${kind}">
<a class="pular" href="#conteudo">${esc(interfaceText[locale].skip)}</a>
${navigation(locale, { base, home, otherHref, kind, slug })}
<main id="conteudo" class="mesa">
${body}
</main>
<script src="${base}script.js" defer></script>
</body>
</html>
`.replace(/(<a [^>]*href="[^"]*?)index\.html/g, (_, start) => (start.endsWith('"') ? `${start}./` : start)); // o endereço de uma pasta basta
}

/* ---- página inicial ---- */

function homePage(locale) {
  const w = words[locale];
  const ui = interfaceText[locale];
  const me = personal[locale];
  const base = locale === 'en' ? '../' : '';
  const all = projects[locale];
  const get = (slug) => all.find((project) => project.slug === slug);
  const [whatsapp, github, linkedin] = me.socials;
  const row = Object.fromEntries(['interests', 'direction', 'education', 'language'].map((key, i) => [key, about[locale].rows[i]]));

  const actions = (project) =>
    `<p class="acoes">${[
      link(casePath(locale, project.slug), ui.projects.caseStudy, ` aria-label="${esc(`${ui.projects.caseStudy}: ${project.title}`)}"`),
      project.live && link(project.live.href, project.live.label),
      ...project.code.map((item) => link(item.href, item.label)),
    ].filter(Boolean).join('')}</p>`;
  const kindOf = (project) => `${project.category}${project.year ? `, ${project.year}` : ''}`;
  /** A primeira decisão do estudo de caso. No de pagamentos, os quatro padrões são o destaque. */
  const highlights = ({ slug, caseStudy }) => caseStudy.decisions.slice(0, slug === 'sistema-de-pagamentos' ? 4 : 1).map((item) => item.title).join(', ');
  const caseHref = (project) => casePath(locale, project.slug);

  /** Todo projeto traz as mesmas informações, na mesma ordem: título, foto inteira, resumo, links e ficha. */
  const slide = (slug, layout, lines) => {
    const project = get(slug);
    const [kind, builtWith, highlight] = w.sheet;
    return `<article class="lamina larga projeto ${layout}" id="${slug}"><div class="dentro">
${poster(project.title, lines ?? posters[slug][locale], 'h3')}
<a class="foto" href="${caseHref(project)}" tabindex="-1" aria-hidden="true" style="view-transition-name:${slug}">${image(project.images[0], base, '(max-width: 800px) 100vw, 62vw')}${video(project.images[0], base)}</a>
<div class="texto-projeto entra"><p class="corrido">${esc(project.summary)}</p>${actions(project)}</div>
<dl class="ficha-projeto regua">
<div><dt>${kind}</dt><dd>${esc(kindOf(project))}</dd></div>
<div><dt>${builtWith}</dt><dd>${esc(project.stack.join(', '))}</dd></div>
<div><dt>${highlight}</dt><dd>${esc(highlights(project))}</dd></div>
</dl>
</div></article>`;
  };

  const tech = technologyGroups[locale];
  const unused = tech.flatMap((group) => group.items).filter((item) => !item.usedIn.length);

  const body = `
<section class="lamina larga capa"><div class="dentro">
<h1 class="cartaz"><span class="so-leitor">Thiago Brito, portfolio</span><span aria-hidden="true">${line('PORT')}${line('FOLIO')}</span></h1>
<img class="retrato" src="${base}img/retrato.webp" width="824" height="1030" alt="${esc(w.portrait)}" fetchpriority="high">
<div class="ficha">
<p class="nome">Thiago Brito</p>
<ul><li>${esc(me.role[0])}</li><li>${link(github.href, 'GitHub')}</li><li>${link(linkedin.href, 'LinkedIn')}</li><li>${link(resume[locale].path, resume[locale].title)}</li></ul>
</div>
</div></section>

<section class="lamina larga sobre" id="sobre"><div class="dentro">
<h2 class="cartaz"><span class="so-leitor">${w.about[0]}</span><span aria-hidden="true">${line(w.about[1])}${line(w.about[2], ' segunda')}</span></h2>
<div class="corrido">${about[locale].paragraphs.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('')}</div>
<img src="${base}img/sobre.webp" width="720" height="1012" alt="${esc(w.mirror)}" loading="lazy">
<dl class="regua">${[row.direction, row.interests, row.language].map((item) => `<div><dt>${esc(item.title)}</dt><dd>${esc(item.detail)}</dd></div>`).join('')}</dl>
</div></section>

<section class="lamina larga indice" id="projetos"><div class="dentro">
${poster(w.projects[0], w.projects.slice(1))}
<div class="previa" aria-hidden="true">${all.map((project, i) => image(project.images[0], base, '36vw').replace('<img', `<img${i ? '' : ' data-ativa'}`).replace(/alt="[^"]*"/, 'alt=""')).join('')}</div>
<ol>${all.map((project) => `<li class="regua"><a href="${caseHref(project)}"><span class="titulo">${esc(project.title)}</span><span>${esc(project.category)}</span><span>${project.year ?? ''}</span></a></li>`).join('')}</ol>
</div></section>

${slide('vini-vinhos', 'direita')}
${slide('ponto-eletronico', 'esquerda')}
${slide('doces-da-manu', 'topo', ['DOCES DA MANU'])}
${slide('perfumaria-3d', 'esquerda')}
${slide('sistema-de-pagamentos', 'direita')}

<section class="lamina larga tecnologias" id="tecnologias"><div class="dentro">
${poster(w.tech[0], w.tech.slice(1))}
<dl>${tech.map((group) => `<div class="regua"><dt>${esc(group.label)}</dt><dd>${group.items.filter((item) => item.usedIn.length).map((item) => `<span>${esc(item.name)}</span>`).join(' ')}</dd></div>`).join('')}</dl>
<p class="nota">${w.unused}: ${unused.map((item) => esc(item.name)).join(', ')}.</p>
</div></section>

<section class="lamina larga experiencia" id="experiencia"><div class="dentro">
${striped(w.nav[3][1], w.experience, 'h2')}
<ol>${experience[locale].map((job) => `<li class="regua">
<p class="datas">${formatMonth(job.start, locale)} ${ui.experience.to} ${job.end ? formatMonth(job.end, locale) : ui.experience.present}</p>
<h3>${esc(job.company)}</h3>
<p class="tipo">${esc(job.role)}</p>
<p>${esc(job.summary)}</p>
<ul>${job.highlights.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
</li>`).join('')}</ol>
</div></section>

<section class="lamina horas"><div class="dentro">
<p class="recorte" aria-hidden="true" data-conta="${w.hours[0]}">${w.hours[0]}</p>
<h3 class="cartaz"><span class="so-leitor">${w.hours[0]} ${w.hours[1]}</span><span aria-hidden="true">${line(w.hours[1])}</span></h3>
<table><caption class="so-leitor">${w.coursesTitle}</caption><tbody>${w.courses.map(([name, school, hours]) => `<tr><th scope="row">${esc(name)}</th><td>${esc(school)}</td><td>${hours} h</td></tr>`).join('')}</tbody></table>
</div></section>

<section class="lamina semestre"><div class="dentro">
<p class="recorte" aria-hidden="true">${line(w.semester[0])}</p>
${striped(`${w.semester[0]} ${w.semester[1]}`, w.semester[1], 'h3')}
<div class="coluna">${poster(row.education.title, w.semester[2], 'p')}<p class="corrido">${esc(row.education.detail.split('. ')[0])}.</p></div>
</div></section>

<p class="lamina credo vinho"><span class="dentro"><span class="so-leitor">${w.creed[0].join(' ')}</span><span class="ordem" aria-hidden="true">${scattered(w.creed[0])}</span></span></p>
<p class="lamina credo"><span class="dentro"><span class="enche">${w.creed[1].map((text) => `<span>${esc(text)}</span>`).join(' ')}</span></span></p>

<section class="lamina larga contato" id="contato"><div class="dentro">
${poster(w.contact[0], w.contact.slice(1))}
<div class="coluna">
<p class="frase">${esc(ui.contact.title)}</p>
<ul class="contatos">
<li class="regua"><span>${esc(ui.contact.email)}</span>${link(`mailto:${me.email}`, me.email)}</li>
<li class="regua"><span>WhatsApp</span>${link(whatsapp.href, '+55 61 99932-0341')}</li>
<li class="regua"><span>LinkedIn</span>${link(linkedin.href, 'thiago-da-costa-brito')}</li>
<li class="regua"><span>GitHub</span>${link(github.href, 'thiagocb2504')}</li>
<li class="regua"><span>${resume[locale].title}</span>${link(resume[locale].path, w.seeResume)}</li>
</ul>
</div>
<form class="regua" data-para="${me.email}">
<h3>${esc(ui.contact.form)}</h3>
<label>${esc(ui.contact.subject)}<input name="subject" required></label>
<label>${esc(ui.contact.message)}<textarea name="body" rows="4" maxlength="1200" required></textarea></label>
<p><button>${esc(ui.contact.openMail)}</button><span>${esc(ui.contact.mailHint)}</span></p>
</form>
<p class="rodape">${esc(me.location.city)}<a href="#conteudo">${w.top}</a></p>
</div></section>`;

  return page(locale, {
    title: ui.title, description: w.description, base, home: 'index.html',
    otherHref: locale === 'en' ? '../index.html' : 'en/index.html', path: { pt: '', en: 'en/' }, body, kind: 'inicio',
  });
}

/* ---- estudo de caso ---- */

function casePage(locale, index) {
  const w = words[locale];
  const ui = interfaceText[locale].projects;
  const all = projects[locale];
  const project = all[index];
  const next = all[(index + 1) % all.length];
  const base = locale === 'en' ? '../../../' : '../../';
  const { problem, decisions, result } = project.caseStudy;
  const [cover, ...rest] = project.images;

  const body = `
<section class="lamina larga abertura"><div class="dentro">
${poster(project.title, posters[project.slug][locale], 'h1')}
<div class="coluna">
<p class="tipo">${esc(project.category)}${project.year ? `, ${project.year}` : ''}</p>
<p class="resumo">${esc(project.summary)}</p>
<p class="acoes">${[project.live, ...project.code].filter(Boolean).map((item) => link(item.href, item.label)).join('')}</p>
${project.live?.note ? `<p class="nota">${esc(project.live.note)}</p>` : ''}
<p class="pe">${w.stack} ${esc(project.stack.join(', '))}.</p>
</div>
<div class="foto" style="view-transition-name:${project.slug}">${image(cover, base, '95vw', true)}${video(cover, base)}</div>
</div></section>

<section class="lamina texto vinho"><div class="dentro"><h2>${esc(ui.problem)}</h2><p>${esc(problem)}</p></div></section>
<section class="lamina texto"><div class="dentro"><h2>${esc(ui.result)}</h2><p>${esc(result)}</p></div></section>

<section class="lamina larga decisoes"><div class="dentro">
<h2>${esc(ui.decisions)}</h2>
<ul>${decisions.map((item) => `<li class="regua"><h3>${esc(item.title)}</h3><p>${esc(item.text)}</p></li>`).join('')}</ul>
</div></section>
${rest.map((picture, i) => `<figure class="lamina galeria${rest.length % 2 && i === rest.length - 1 ? ' larga' : ''}"><div class="dentro">${image(picture, base, rest.length % 2 && i === rest.length - 1 ? '95vw' : '(max-width: 800px) 100vw, 48vw')}</div></figure>`).join('\n')}
<nav class="lamina larga proximo vinho" aria-label="${w.next}"><div class="dentro">
<p>${w.next}</p>
<a class="cartaz" href="../../${casePath(locale, next.slug)}"><span class="so-leitor">${esc(next.title)}</span><span aria-hidden="true">${line(next.title.toUpperCase())}</span></a>
<p><a href="../../index.html#projetos">${w.back}</a></p>
</div></nav>`;

  return page(locale, {
    title: `${project.title} | Thiago Brito`, description: project.summary, base, home: '../../index.html',
    otherHref: `${base}${w.other === 'en' ? 'en/' : ''}${casePath(w.other, project.slug)}`, path: { pt: casePath('pt', project.slug), en: `en/${casePath('en', project.slug)}` }, body, kind: 'caso', slug: project.slug,
  });
}

/* ---- currículo: .folha não existe na tela; na impressão, cada uma é uma página A4 (impressao.css) ---- */

function resumePage(locale) {
  const w = words[locale];
  const me = personal[locale];
  const cv = resume[locale];
  const base = locale === 'en' ? '../../' : '../';
  const [whatsapp, github, linkedin] = me.socials;
  const name = 'Thiago da Costa Brito';
  const file = `${base}${cv.file}`;
  const plain = (href) => href.replace(/^https:\/\/(www\.)?|\/$/g, '');
  const linksOf = (slug) => {
    const project = projects[locale].find((item) => item.slug === slug);
    return [project.live, ...project.code].filter(Boolean).map((item) => link(item.href, item.label)).join('');
  };
  const emOf = (text) => line(text.toUpperCase()).match(/--em:([\d.]+)/)[1];
  const totalHours = cv.courses.reduce((sum, [, , hours]) => sum + parseInt(hours, 10), 0);
  const heading = ([label, ...lines]) => poster(label, lines);

  const body = `
<div class="folha um">
<section class="lamina larga abertura"><div class="dentro">
<div class="so-tela">${poster(cv.title, cv.poster, 'h1')}</div>
<div class="coluna">
<p class="nome-cv" style="--em:${emOf(name)}">${name}</p>
<p class="cargo">${esc(cv.role)}</p>
<ul class="contatos-cv"><li>${esc(me.location.city)}</li><li>${link(whatsapp.href, '+55 61 99932-0341')}</li><li>${link(`mailto:${me.email}`, me.email)}</li><li>${link(github.href, plain(github.href))}</li><li>${link(linkedin.href, plain(linkedin.href))}</li><li>${link(`${site}/`, plain(site))}</li></ul>
<p class="resumo-cv">${esc(cv.summary)}</p>
<ul class="principais" aria-label="${cv.mainSkillsTitle}" style="--em:${emOf(mainSkills.join(' '))}">${mainSkills.map((name) => `<li>${name}</li>`).join(' ')}</ul>
<p class="acoes so-tela">${link(file, cv.download, ` download="${cv.file}"`)}${link(base + cv.standard, cv.downloadStandard, ` download="${cv.standard}"`)}</p>
</div>
</div></section>

<section class="lamina larga experiencia"><div class="dentro">
${striped(cv.experience[0], cv.experience[1], 'h2')}
<ol>${cv.jobs.map((job) => `<li class="regua">
<p class="datas">${job.dates}</p>
<h3>${esc(job.company)}</h3>
<p class="tipo">${esc(job.role)}</p>
${job.stack ? `<p class="pilha">${esc(job.stack)}</p>` : ''}
<ul>${job.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
</li>`).join('')}</ol>
</div></section>

<section class="lamina larga habilidades"><div class="dentro">
${heading(cv.skillsTitle)}
<dl>${cv.skills.map(([label, items]) => `<div class="regua"><dt>${esc(label)}</dt><dd>${esc(items)}</dd></div>`).join('')}</dl>
</div></section>
</div>

<div class="folha dois">
<section class="lamina larga decisoes projetos-cv"><div class="dentro">
<h2>${cv.projectsTitle}</h2>
<ul>${cv.projects.map(([slug, title, stack, text]) => `<li class="regua ${weight[slug] ?? ''}"><h3>${esc(title)}</h3><p class="pilha">${esc(stack)}</p><p>${esc(text)}</p><p class="links">${linksOf(slug)}</p></li>`).join('')}</ul>
</div></section>

<section class="lamina texto vinho formacao"><div class="dentro"><h2>${cv.educationTitle}</h2><div>${cv.education.map(([title, detail]) => `<div class="bloco"><h3>${esc(title)}</h3><p>${esc(detail)}</p></div>`).join('')}</div></div></section>
<section class="lamina texto cursos"><div class="dentro"><h2 class="total"><span>${totalHours}</span> <span>${cv.coursesTitle.join(' <br>')}</span></h2>
<table><tbody>${cv.courses.map(([title, school, hours]) => `<tr><th scope="row">${esc(title)}</th><td>${esc(school)}</td><td>${hours}</td></tr>`).join('')}</tbody></table>
</div></section>
</div>

<div class="lamina larga proximo vinho so-tela"><div class="dentro">
<p>${cv.footer}</p>
<div class="modelos">${[[cv.file, cv.download, cv.models.design], [cv.standard, cv.downloadStandard, cv.models.standard]].map(([name, label, [title, detail]]) => `<a class="regua" href="${base}${name}" download="${name}"><span class="so-leitor">${label}.</span><span class="cartaz" aria-hidden="true">${line(title)}</span><span>${detail}</span></a>`).join('')}</div>
</div></div>`;

  return page(locale, {
    title: `${cv.title} | Thiago Brito`, description: `${name}, ${cv.role}. ${w.description}`, base, home: '../index.html',
    otherHref: `${base}${w.other === 'en' ? 'en/' : ''}${resume[w.other].path}`, path: { pt: resume.pt.path, en: `en/${resume.en.path}` }, body, kind: 'curriculo',
  });
}

/* ---- endereço que não existe: aparece em qualquer pasta, então tudo parte da raiz ---- */

function missingPage() {
  const { title, heading, back } = interfaceText.pt.notFound;
  const english = interfaceText.en.notFound;
  const body = `
<section class="lamina larga perdida"><div class="dentro">
${poster(title, ['404'], 'h1')}
<div class="coluna">
<p class="resumo">${esc(heading)}</p><p class="acoes">${link('/', back)}</p>
<p class="resumo" lang="en">${esc(english.heading)}</p><p class="acoes" lang="en">${link('/en/', english.back)}</p>
</div>
</div></section>`;
  return page('pt', { title: `${title} | Thiago Brito`, description: heading, base: '/', home: '/index.html', otherHref: '/en/', body, kind: 'erro' });
}

/* ---- gravação ---- */

await rm(dist, { recursive: true, force: true });
const write = async (path, content) => {
  const file = resolve(dist, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, content);
};
for (const locale of ['pt', 'en']) {
  const root = locale === 'en' ? 'en/' : '';
  await write(`${root}index.html`, homePage(locale));
  await write(root + resume[locale].path, resumePage(locale));
  for (const [i, project] of projects[locale].entries()) await write(root + casePath(locale, project.slug), casePage(locale, i));
}
await cp(resolve(here, 'img'), resolve(dist, 'img'), { recursive: true });
for (const file of ['anton.woff2', 'newsreader.woff2']) await cp(resolve(here, 'fontes', file), resolve(dist, 'fontes', file));
for (const file of ['style.css', 'script.js', 'favicon.svg', 'impressao.css']) await cp(resolve(here, file), resolve(dist, file));
for (const path of used) await cp(resolve(here, `.${path}`), resolve(dist, 'img', basename(path)));
/* os PDFs ficam guardados em pdf/: assim, gerar o site não depende de ter o Chrome instalado */
const printCss = await readFile(resolve(here, 'impressao.css'), 'utf8');
const seals = JSON.parse(await readFile(resolve(here, 'pdf/origem.json'), 'utf8').catch(() => '{}'));
for (const locale of ['pt', 'en']) {
  const { file } = resume[locale];
  if (seals[file]) await cp(resolve(here, 'pdf', file), resolve(dist, file));
  if (seals[file] !== fingerprint(resumePage(locale), printCss)) console.warn(`pdf/${file} está desatualizado: rode node pdf.mjs`);
  const { standard } = resume[locale];
  if (seals[standard]) await cp(resolve(here, 'pdf', standard), resolve(dist, standard));
  if (seals[standard] !== standardFingerprint(await readFile(resolve(here, `padrao/${locale}.html`), 'utf8'))) console.warn(`pdf/${standard} está desatualizado: rode node pdf.mjs`);
}

/* o que o GitHub Pages e os buscadores esperam na raiz */
await write('404.html', missingPage());
const urls = ['pt', 'en'].flatMap((locale) => ['', resume[locale].path, ...projects[locale].map(({ slug }) => casePath(locale, slug))].map((path) => `${site}/${locale === 'en' ? 'en/' : ''}${path.replace('index.html', '')}`));
await write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`);
await write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
await cp(resolve(here, 'og'), dist, { recursive: true });
for (const file of ['CNAME', '.nojekyll', '.well-known', 'assets/thiago-brito.vcf']) await cp(resolve(here, '..', file), resolve(dist, file), { recursive: true });

/* endereços de versões anteriores que continuam por aí em links: o currículo em PDF e duas páginas */
if (seals[resume.pt.file]) await cp(resolve(here, 'pdf', resume.pt.file), resolve(dist, 'assets/CV_TI_THIAGO_BRITO.pdf'));
for (const [from, to] of [['como-fiz', '/'], ['en/how-i-built', '/en/']]) {
  await write(`${from}/index.html`, `<!doctype html>\n<meta charset="utf-8">\n<title>Thiago Brito</title>\n<link rel="canonical" href="${site}${to}">\n<meta http-equiv="refresh" content="0; url=${to}">\n<a href="${to}">${site}${to}</a>\n`);
}
console.log(`${2 * (projects.pt.length + 2)} páginas e ${used.size} imagens e vídeos em dist/`);
