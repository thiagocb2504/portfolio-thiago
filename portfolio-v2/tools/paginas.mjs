/* Roda depois do build e completa dist/ para o GitHub Pages:
   - um index.html por página e por língua, com título, descrição e imagem próprios (o Pages não conhece as rotas do React);
   - 404.html, robots.txt e sitemap.xml;
   - redirecionamentos dos endereços que só o site anterior tinha;
   - arquivos do site atual que precisam continuar nos mesmos endereços. */
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer, loadEnv } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const site = loadEnv('production', root).VITE_SITE_URL;
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

const server = await createServer({ root, server: { middlewareMode: true, watch: null }, appType: 'custom', logLevel: 'error' });
const { projects } = await server.ssrLoadModule('/src/data/projects.ts');
const { interfaceText } = await server.ssrLoadModule('/src/data/interface.ts');
const { homePath, languageTag, locales, projectPath } = await server.ssrLoadModule('/src/i18n/locale.ts');
await server.close();

const html = await readFile(resolve(dist, 'index.html'), 'utf8');
// a retícula do Hero só existe na página inicial: as outras não precisam baixar o mapa cedo
const withoutPortrait = html.replace(/\s*<link rel="preload"[^>]*as="image"[^>]*>/, '');

/** O que o index.html, que é a página em português, diz de outro jeito em inglês. */
const english = [
  [/<html lang="[^"]*"/, '<html lang="en"'],
  [/(<meta property="og:locale" content=")[^"]*/, '$1en_US'],
  [/(<meta property="og:image" content=")[^"]*/, `$1${site}/og-en.jpg`],
  [/(<meta property="og:image:alt" content=")[^"]*/, '$1Thiago Brito, Software Developer and Digital Creator, next to a portrait drawn in lines'],
  [/("jobTitle": ")[^"]*/, '$1Software Development Intern'],
  [/("CollegeOrUniversity", "name": ")[^"]*/, '$1Catholic University of Brasília'],
  [/<noscript>.*?<\/noscript>/s, '<noscript>Thiago Brito, software developer in Brasília, Brazil. This site needs JavaScript. Contact: thiagodacostab2504@gmail.com</noscript>'],
];

/** Falha se o index.html mudar e um trecho sumir. */
const swap = (text, swaps) =>
  swaps.reduce((result, [pattern, value]) => {
    if (!pattern.test(result)) throw new Error(`index.html sem ${pattern}`);
    return result.replace(pattern, value);
  }, text);

const urls = [];

/** Grava uma página nas duas línguas, cada uma apontando para a outra. `paths` e `texts` são por língua. */
async function publish(template, paths, texts) {
  const alternates = [...locales.map((locale) => [languageTag[locale], paths[locale]]), ['x-default', paths.pt]]
    .map(([tag, path]) => `<link rel="alternate" hreflang="${tag}" href="${site}${path}" />`)
    .join('\n    ');
  for (const locale of locales) {
    const url = site + paths[locale];
    const { title, description } = texts[locale];
    const file = resolve(dist, `.${paths[locale]}index.html`);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(
      file,
      swap(template, [
        ...(locale === 'en' ? english : []),
        [/<title>.*?<\/title>/s, `<title>${escape(title)}</title>`],
        [/(<meta name="description" content=")[^"]*/, `$1${escape(description)}`],
        [/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />\n    ${alternates}`],
        [/(<meta property="og:url" content=")[^"]*/, `$1${url}`],
        [/(<meta property="og:title" content=")[^"]*/, `$1${escape(title)}`],
        [/(<meta property="og:description" content=")[^"]*/, `$1${escape(description)}`],
      ]),
    );
    urls.push(url);
  }
}

const byLocale = (read) => Object.fromEntries(locales.map((locale) => [locale, read(locale)]));

const homeDescription = {
  pt: html.match(/<meta name="description" content="([^"]*)/)[1],
  en: 'Portfolio of Thiago Brito, a developer interested in technology, software development and digital experiences.',
};
await publish(html, byLocale(homePath), byLocale((locale) => ({ title: interfaceText[locale].title, description: homeDescription[locale] })));

for (const [i, { slug, caseStudy }] of projects.pt.entries()) {
  if (!caseStudy) continue;
  const texts = byLocale((locale) => ({ title: `${projects[locale][i].title} | Thiago Brito`, description: projects[locale][i].summary }));
  await publish(withoutPortrait, byLocale((locale) => `${projectPath(locale, slug)}/`), texts);
}

await writeFile(resolve(dist, '404.html'), withoutPortrait.replace('</title>', '</title>\n    <meta name="robots" content="noindex" />').replace(/\s*<link rel="canonical"[^>]*>/, ''));
const moved = { '/como-fiz/': homePath('pt'), '/en/how-i-built/': homePath('en') };
for (const [from, to] of Object.entries(moved)) {
  await mkdir(resolve(dist, `.${from}`), { recursive: true });
  await writeFile(
    resolve(dist, `.${from}index.html`),
    `<!doctype html>\n<meta charset="UTF-8" />\n<title>Thiago Brito</title>\n<link rel="canonical" href="${site}${to}" />\n<meta http-equiv="refresh" content="0; url=${to}" />\n<a href="${to}">${site}${to}</a>\n`,
  );
}

await writeFile(resolve(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
await writeFile(
  resolve(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`,
);

for (const file of ['CNAME', '.nojekyll', '.well-known', 'assets/CV_TI_THIAGO_BRITO.pdf', 'assets/thiago-brito.vcf']) {
  await cp(resolve(root, '..', file), resolve(dist, file), { recursive: true });
}
console.log(`${urls.length} páginas, 404, robots e sitemap em dist/`);
