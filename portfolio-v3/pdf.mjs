/* Imprime as páginas do currículo em pdf/, com o desenho de impressao.css.
   Rode depois de mudar curriculo.mjs ou impressao.css: node build.mjs && node pdf.mjs
   Precisa do Chrome ou Chromium. Se ele não estiver no PATH: CHROME=/caminho/do/chrome node pdf.mjs */
import { execFile } from 'node:child_process';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { fingerprint, resume } from './curriculo.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const css = await readFile(resolve(here, 'impressao.css'), 'utf8');
await mkdir(resolve(here, 'pdf'), { recursive: true });
const seals = {};
for (const [locale, { path, file }] of Object.entries(resume)) {
  const page = resolve(here, 'dist', locale === 'en' ? 'en' : '', path);
  const out = resolve(here, 'pdf', file);
  await promisify(execFile)(process.env.CHROME ?? 'google-chrome', [
    '--headless', '--no-pdf-header-footer', '--allow-file-access-from-files', '--virtual-time-budget=4000',
    `--print-to-pdf=${out}`, pathToFileURL(page).href,
  ]);
  await cp(out, resolve(here, 'dist', file));
  seals[file] = fingerprint(await readFile(page, 'utf8'), css);
  console.log(`pdf/${file}`);
}
await writeFile(resolve(here, 'pdf/origem.json'), `${JSON.stringify(seals, null, 2)}\n`);
