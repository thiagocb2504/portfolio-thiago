/* Imprime em pdf/ os dois modelos do currículo: o do site, com o desenho de impressao.css, e o padrão, de padrao/.
   Rode depois de mudar curriculo.mjs, impressao.css ou padrao/: node build.mjs && node pdf.mjs
   O padrão usa Arial: sem ela instalada, sai com outra fonte.
   Precisa do Chrome ou Chromium. Se ele não estiver no PATH: CHROME=/caminho/do/chrome node pdf.mjs */
import { execFile } from 'node:child_process';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { fingerprint, standardFingerprint, resume } from './curriculo.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const css = await readFile(resolve(here, 'impressao.css'), 'utf8');
await mkdir(resolve(here, 'pdf'), { recursive: true });
const seals = {};
const print = async (page, file) => {
  const out = resolve(here, 'pdf', file);
  await promisify(execFile)(process.env.CHROME ?? 'google-chrome', [
    '--headless', '--no-pdf-header-footer', '--allow-file-access-from-files', '--virtual-time-budget=4000',
    `--print-to-pdf=${out}`, pathToFileURL(page).href,
  ]);
  await cp(out, resolve(here, 'dist', file));
  console.log(`pdf/${file}`);
};
for (const [locale, { path, file, standard }] of Object.entries(resume)) {
  const page = resolve(here, 'dist', locale === 'en' ? 'en' : '', path);
  await print(page, file);
  seals[file] = fingerprint(await readFile(page, 'utf8'), css);
  const source = resolve(here, 'padrao', `${locale}.html`);
  await print(source, standard);
  seals[standard] = standardFingerprint(await readFile(source, 'utf8'));
}
await writeFile(resolve(here, 'pdf/origem.json'), `${JSON.stringify(seals, null, 2)}\n`);
