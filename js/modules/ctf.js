/* =========================
   CTF: BANDEIRA DO CONSOLE
   A segunda bandeira aparece para quem abre o console do navegador (F12).
   As regras e a conferência ficam no terminal do site (comandos ctf e flag).
========================= */

const EN = document.documentElement.lang === 'en';

const neon = 'color:#ff3b3b;font:600 13px/1.6 "Geist Mono",monospace;text-shadow:0 0 6px rgba(255,0,0,.7)';
const plain = 'color:#b9aea8;font:12px/1.6 "Geist Mono",monospace';

console.log(
  `%c> ${EN ? 'Hey, you opened the console.' : 'Ei, você abriu o console.'}\n%c` +
  (EN
    ? 'CTF 2/3: flag{o_console_tambem_fala}\nNext hint: every serious site has a security.txt (RFC 9116).\nCheck your flags in the site terminal (Ctrl K): flag <your flag>'
    : 'CTF 2/3: flag{o_console_tambem_fala}\nPróxima dica: todo site sério tem um security.txt (RFC 9116).\nConfira suas bandeiras no terminal do site (Ctrl K): flag <sua bandeira>'),
  neon,
  plain
);
