/* =========================
   CTF
   Três bandeiras no formato flag{...} escondidas no site, conferidas pelo terminal
   (comando flag). Aqui ficam só os hashes SHA-256 delas, não o texto: ler este arquivo
   não entrega as respostas. O progresso fica no localStorage do visitante.

   É um jogo: nenhuma bandeira depende de falha de segurança.
========================= */

const HASHES = [
  '2daf145f511317e1476c7e13e1ccc3d578b9f9ccb2a671b117eb383194760bff', // 1: no código-fonte
  '925c7e29aea4bb12e392910332f5c628c553b27003b9e6b2b8ed4e575d10300e', // 2: no console
  '2ab78d82bc82d4bc5a4e1e3623b3743003068ebc268e507f9d6261fe04d419e9' // 3: no security.txt
];
const KEY = 'ctf-thiago';

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function load() {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) || '[]'));
  } catch {
    return new Set();
  }
}

export const TOTAL = HASHES.length;

export function progress() {
  return load().size;
}

/** confere uma bandeira: { ok, number (1 a 3), already, found } */
export async function submitFlag(text) {
  const hash = await sha256(text.trim());
  const index = HASHES.indexOf(hash);
  const found = load();
  if (index < 0) return { ok: false, found: found.size };
  const already = found.has(index);
  found.add(index);
  try {
    localStorage.setItem(KEY, JSON.stringify([...found]));
  } catch {
    /* navegação privada sem localStorage: vale só nesta visita */
  }
  return { ok: true, number: index + 1, already, found: found.size };
}
