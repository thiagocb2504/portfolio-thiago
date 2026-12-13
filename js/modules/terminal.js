/* =========================
   TERMINAL ESCONDIDO
   Aperte ` (crase) em qualquer lugar, ou o botão >_ do rodapé.
   Os textos vêm da própria página: o terminal mostra sempre o que está no site.
========================= */

import { processarPagamento, METODOS } from '../components/payment-flow.js';
import { submitFlag, progress, TOTAL } from '../components/ctf.js';

const EN = document.documentElement.lang === 'en';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clean = (text) => (text || '').replace(/\s+/g, ' ').trim();

const T = EN
  ? {
      title: 'Terminal',
      welcome: "Welcome to Thiago's portfolio. Type help to see the commands.",
      unknown: (cmd) => `command not found: ${cmd}. Type help to see the commands.`,
      suggest: (cmd, guess) => `command not found: ${cmd}. Did you mean ${guess}?`,
      help: 'Commands:',
      projectsHint: 'Type project and a name to open one, e.g.: project pagamentos',
      projectMissing: (name) => `project not found: ${name}. Type projects to see the list.`,
      opening: (what) => `opening ${what}...`,
      sudo: 'Permission denied. But you can hire me: type contact.',
      close: 'Close terminal'
    }
  : {
      title: 'Terminal',
      welcome: 'Bem-vindo ao portfólio do Thiago. Digite ajuda para ver os comandos.',
      unknown: (cmd) => `comando não encontrado: ${cmd}. Digite ajuda para ver os comandos.`,
      suggest: (cmd, guess) => `comando não encontrado: ${cmd}. Você quis dizer ${guess}?`,
      help: 'Comandos:',
      projectsHint: 'Digite projeto e o nome para abrir um, ex.: projeto pagamentos',
      projectMissing: (name) => `projeto não encontrado: ${name}. Digite projetos para ver a lista.`,
      opening: (what) => `abrindo ${what}...`,
      sudo: 'Permissão negada. Mas dá para me contratar: digite contato.',
      close: 'Fechar terminal'
    };

/* ---------- dados lidos da página ---------- */

const projects = () => $$('.projects-grid > .pcard').map((card) => ({
  id: card.dataset.project,
  title: clean($('.pcard-open', card)?.textContent),
  meta: clean([...($('.pcard-meta', card)?.childNodes || [])].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ')),
  desc: clean($('.pcard-desc', card)?.textContent),
  open: () => $('.pcard-open', card)?.click()
}));

const link = (part) => $(`a[href*="${part}"]`)?.getAttribute('href');

/* ---------- comandos ---------- */

const commands = {
  help: {
    names: ['ajuda', 'help', '?'],
    about: EN ? 'show this list' : 'mostra esta lista',
    run: (out) => {
      out(T.help, 'accent');
      Object.values(commands).forEach((c) => out(`  ${c.names[EN ? 1 : 0].padEnd(16)} ${c.about}`));
    }
  },
  whoami: {
    names: ['whoami', 'whoami'],
    about: EN ? 'who I am' : 'quem eu sou',
    run: (out) => {
      out('Thiago da Costa Brito', 'accent');
      out(clean($('.intro-text .lead')?.textContent));
      // áreas (as etiquetas do topo), trabalho atual (a 1ª linha da Experiência) e estudo
      const tags = $$('.intro-tag').map((b) => clean(b.textContent).replace(/\s*(novo|new)$/i, ''));
      if (tags.length) out(`  ${(EN ? 'Areas' : 'Áreas').padEnd(10)} ${tags.join(' · ')}`);
      const job = $('.ledger-row');
      if (job) out(`  ${(EN ? 'Work' : 'Trabalho').padEnd(10)} ${clean($('h3', job)?.textContent)} · ${clean($('.ledger-org', job)?.textContent)}`);
      const edu = $('.edu');
      if (edu) out(`  ${(EN ? 'Studies' : 'Estudo').padEnd(10)} ${clean($('h3', edu)?.textContent)} · ${clean($('h3 + p', edu)?.textContent)}`);
    }
  },
  experience: {
    names: ['experiencia', 'experience'],
    about: EN ? 'where I have worked' : 'onde já trabalhei',
    run: (out) => {
      $$('.ledger-row').forEach((row) => {
        const when = clean($$('.ledger-when span', row).map((s) => s.textContent).join(' – '));
        out(`${clean($('h3', row)?.textContent)} · ${clean($('.ledger-org', row)?.textContent)}`, 'accent');
        out(`  ${when}`);
      });
    }
  },
  projects: {
    names: ['projetos', 'projects'],
    about: EN ? 'list the projects' : 'lista os projetos',
    run: (out) => {
      projects().forEach((p) => {
        out(`${p.id.padEnd(14)} ${p.title}`, 'accent');
        out(`  ${p.desc}`);
      });
      out(T.projectsHint, 'muted');
    }
  },
  project: {
    names: ['projeto', 'project'],
    about: EN ? '<name> open a project' : '<nome> abre um projeto',
    run: (out, args) => {
      const name = (args[0] || '').toLowerCase();
      const found = projects().find((p) => p.id === name || p.title.toLowerCase().includes(name));
      if (!name || !found) {
        out(T.projectMissing(name || '?'), 'error');
        return;
      }
      out(T.opening(found.title), 'muted');
      close();
      found.open();
    }
  },
  stack: {
    names: ['stack', 'stack'],
    about: EN ? 'technologies I use' : 'tecnologias que uso',
    run: (out) => {
      $$('.stack-col').forEach((col) => {
        out(clean($('h3', col)?.textContent), 'accent');
        out(`  ${$$('li', col).map((li) => clean(li.textContent)).join(' · ')}`);
      });
    }
  },
  certificates: {
    names: ['certificados', 'certificates'],
    about: EN ? 'courses and certificates' : 'cursos e certificados',
    run: (out) => {
      $$('.courses tbody tr').forEach((tr) => {
        const [course, place, hours] = $$('td', tr).map((td) => clean(td.textContent));
        out(`  ${hours.padStart(4)}  ${course} · ${place}`);
      });
      out(EN ? "Opening the certificates folder..." : 'Abrindo a pasta de certificados...', 'muted');
      close();
      $('#certificados')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  },
  contact: {
    names: ['contato', 'contact'],
    about: EN ? 'how to reach me' : 'como falar comigo',
    run: (out) => {
      out(`  e-mail    ${link('mailto:')?.replace('mailto:', '')}`);
      out('  whatsapp  +55 61 99932-0341');
      out(`  linkedin  ${link('linkedin.com')}`);
      out('  github    https://github.com/thiagocb2504');
      out(EN ? '  Type vcard to save my contact.' : '  Digite vcard para salvar meu contato na agenda.', 'muted');
    }
  },
  cv: {
    names: ['cv', 'cv'],
    about: EN ? 'open my résumé (PDF)' : 'abre meu currículo (PDF)',
    run: (out) => {
      out(T.opening('CV'), 'muted');
      close();
      // o clique no link abre a janela do currículo (cv-viewer.js); sem ela, abre o PDF numa aba
      $('a[href*="CV_TI_THIAGO_BRITO.pdf"]:not([tabindex="-1"])')?.click();
    }
  },
  pay: {
    names: ['pagar', 'pay'],
    about: EN ? '<amount> <method> [balance] runs the payments flow' : '<valor> <método> [saldo] roda o fluxo de pagamentos',
    run: (out, args) => {
      const num = (text) => Number(String(text).replace(',', '.'));
      if (!args[0]) {
        out(EN ? 'usage: pay 150 pix [balance]' : 'uso: pagar 150 pix [saldo]', 'muted');
        out(`  ${EN ? 'methods' : 'métodos'}: ${METODOS.join(' · ').toLowerCase()}`, 'muted');
        return;
      }
      // "cartão" e "cartao" valem o mesmo
      const metodo = (args[1] || 'pix').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
      const saldo = args[2] ? num(args[2]) : 500;
      const r = processarPagamento({ cliente: EN ? 'Visitor' : 'Visitante', valor: num(args[0]), metodo }, saldo);
      r.linhas.forEach((l) => out(`[${l.padrao}] ${l.mensagem}`, l.nivel === 'sucesso' ? 'accent' : l.nivel === 'erro' ? 'error' : undefined));
      out(EN ? 'Same flow as the Java code (Chain, Factory, Strategy, Adapter). Open the project to see it animated.'
        : 'Mesmo fluxo do código Java (Chain, Factory, Strategy, Adapter). Abra o projeto para ver animado.', 'muted');
    }
  },
  ctf: {
    names: ['ctf', 'ctf'],
    about: EN ? 'a small hidden capture the flag' : 'um pequeno capture the flag escondido',
    run: (out) => {
      out(EN ? `There are ${TOTAL} flags in the format flag{...} hidden in this site.` : `Há ${TOTAL} bandeiras no formato flag{...} escondidas neste site.`, 'accent');
      out(EN ? '  Start with the page source (Ctrl U). Each flag gives a hint for the next.' : '  Comece pelo código-fonte da página (Ctrl U). Cada bandeira dá a dica da próxima.');
      out(EN ? '  Check one with: flag flag{...}' : '  Confira uma com: flag flag{...}');
      out(EN ? `  Found so far: ${progress()}/${TOTAL}` : `  Encontradas até agora: ${progress()}/${TOTAL}`, 'muted');
      out(EN ? "  It's a game: no flag depends on a real security flaw." : '  É um jogo: nenhuma bandeira depende de falha de segurança de verdade.', 'muted');
    }
  },
  flag: {
    names: ['flag', 'flag'],
    about: EN ? '<flag{...}> checks a CTF flag' : '<flag{...}> confere uma bandeira do CTF',
    run: async (out, args) => {
      if (!args.length) {
        out(EN ? `Found: ${progress()}/${TOTAL}. Type ctf to see the rules.` : `Encontradas: ${progress()}/${TOTAL}. Digite ctf para ver as regras.`, 'muted');
        return;
      }
      const r = await submitFlag(args.join(' '));
      if (!r.ok) {
        out(EN ? 'Wrong flag. Keep looking.' : 'Bandeira errada. Continue procurando.', 'error');
        return;
      }
      if (r.already) out(EN ? `Flag ${r.number} again: you already had this one (${r.found}/${TOTAL}).` : `Bandeira ${r.number} de novo: essa você já tinha (${r.found}/${TOTAL}).`, 'muted');
      else out(EN ? `✓ Flag ${r.number} correct! ${r.found}/${TOTAL}` : `✓ Bandeira ${r.number} certa! ${r.found}/${TOTAL}`, 'accent');
      if (r.found === TOTAL && !r.already) {
        out(EN ? 'You found all of them. Someone who digs like this would fit right in my team.' : 'Você achou todas. Quem fuça assim combina com o meu time.', 'accent');
        out(EN ? 'Type contact and tell me you finished the CTF.' : 'Digite contato e me conte que terminou o CTF.');
      }
    }
  },
  vcard: {
    names: ['vcard', 'vcard'],
    about: EN ? 'saves my contact (vCard)' : 'salva meu contato na agenda (vCard)',
    run: (out) => {
      out(T.opening('vCard'), 'muted');
      $('a[href$=".vcf"]')?.click();
    }
  },
  tour: {
    names: ['tour', 'tour'],
    about: EN ? 'a 1-minute guided tour of the site' : 'um tour guiado de 1 minuto pelo site',
    run: (out) => {
      out(EN ? 'Starting the tour... (Esc stops it)' : 'Começando o tour... (Esc para)', 'muted');
      close();
      setTimeout(() => document.dispatchEvent(new CustomEvent('tour:start')), 300);
    }
  },
  hud: {
    names: ['hud', 'hud'],
    about: EN ? 'turns the engineering panel on or off' : 'liga ou desliga o painel de engenharia',
    run: async (out) => {
      const { toggleHud } = await import('../components/hud.js');
      const on = toggleHud();
      out(on
        ? (EN ? 'Panel on: fps, WebGL contexts, downloads, 3D sprites and the safe, live. Type hud again to turn it off.'
          : 'Painel ligado: fps, contextos WebGL, downloads, sprites 3D e o cofre, ao vivo. Digite hud de novo para desligar.')
        : (EN ? 'Panel off.' : 'Painel desligado.'), on ? 'accent' : 'muted');
    }
  },
  vault: {
    names: ['cofre', 'vault'],
    about: EN ? 'open the safe where my résumé is' : 'abre o cofre onde está meu currículo',
    run: (out) => {
      const vault = $('#cofre');
      if (!vault) return;
      out(EN ? 'combination: 36 · 12 · 48' : 'segredo: 36 · 12 · 48', 'accent');
      out(EN ? 'turning the dial...' : 'girando o segredo...', 'muted');
      close();
      // rolar até o fim da seção é o que abre a porta (js/modules/vault.js)
      const end = vault.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
      window.scrollTo({ top: Math.max(0, end), behavior: 'smooth' });
    }
  },
  github: {
    names: ['github', 'github'],
    about: EN ? 'open my GitHub' : 'abre meu GitHub',
    run: (out) => {
      out(T.opening('GitHub'), 'muted');
      window.open('https://github.com/thiagocb2504', '_blank', 'noopener');
    }
  },
  linkedin: {
    names: ['linkedin', 'linkedin'],
    about: EN ? 'open my LinkedIn' : 'abre meu LinkedIn',
    run: (out) => {
      out(T.opening('LinkedIn'), 'muted');
      window.open(link('linkedin.com'), '_blank', 'noopener');
    }
  },
  site: {
    names: ['comofiz', 'howibuilt', 'bastidores', 'site'],
    about: EN ? 'how I built this site' : 'como fiz este site',
    run: (out) => {
      const page = $('.footer a[href*="como-fiz"], .footer a[href*="how-i-built"]');
      out(T.opening(clean(page?.textContent) || 'site'), 'muted');
      if (page) location.href = page.href;
    }
  },
  language: {
    names: ['idioma', 'language'],
    about: EN ? 'en | pt  switch language' : 'pt | en  troca o idioma',
    run: (out, args) => {
      const want = (args[0] || '').toLowerCase();
      const target = $$('.lang-switch a').find((a) => a.textContent.trim().toLowerCase() === want);
      if (!target) {
        out(EN ? 'usage: language en (or pt)' : 'uso: idioma pt (ou en)', 'error');
        return;
      }
      location.href = target.href;
    }
  },
  clear: {
    names: ['limpar', 'clear'],
    about: EN ? 'clear the screen' : 'limpa a tela',
    run: () => { log.replaceChildren(); }
  },
  exit: {
    names: ['sair', 'exit'],
    about: EN ? 'close the terminal' : 'fecha o terminal',
    run: () => close()
  }
};

// aceita o nome nos dois idiomas, em qualquer versão da página
const lookup = new Map();
Object.values(commands).forEach((c) => c.names.forEach((n) => lookup.set(n, c)));

/* ---------- interface ---------- */

const dialog = document.createElement('dialog');
dialog.className = 'term';
dialog.setAttribute('aria-label', T.title);
dialog.innerHTML = `
  <div class="term-bar">
    <span class="term-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="term-title mono">thiago@portfolio: ~</span>
    <button type="button" class="term-close mono" aria-label="${T.close}">esc</button>
  </div>
  <div class="term-log mono" role="log" aria-live="polite"></div>
  <form class="term-form mono" autocomplete="off">
    <label class="term-prompt" for="term-input">thiago@portfolio:~$</label>
    <input id="term-input" class="term-input" type="text" spellcheck="false" autocapitalize="off" />
  </form>`;
document.body.append(dialog);

const log = $('.term-log', dialog);
const input = $('.term-input', dialog);
const history = [];
let cursor = 0;

const out = (text, kind = '') => {
  const line = document.createElement('p');
  line.className = `term-line${kind ? ` is-${kind}` : ''}`;
  line.textContent = text;
  log.append(line);
  log.scrollTop = log.scrollHeight;
};

// distância de edição, para sugerir o comando certo quando há erro de digitação
const distance = (a, b) => {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = temp;
    }
  }
  return row[b.length];
};

const closest = (name) => {
  let best = null;
  let score = Infinity;
  lookup.forEach((command, key) => {
    // sugere o nome no idioma da página
    if (!command.names.includes(key)) return;
    const d = distance(name, key);
    if (d < score) {
      score = d;
      best = command.names[EN ? 1 : 0];
    }
  });
  return score <= 2 ? best : null;
};

const run = (raw) => {
  // aceita o comando entre aspas ou crases, como aparece nas mensagens de exemplo
  const text = raw.trim().replace(/^[\s'"`“”‘’]+|[\s'"`“”‘’]+$/g, '');
  out(`$ ${raw.trim()}`, 'cmd');
  if (!text) return;
  history.push(raw.trim());
  cursor = history.length;
  const [name, ...args] = text.split(/\s+/).map((part) => part.replace(/^['"`]+|['"`]+$/g, ''));
  const lower = name.toLowerCase();
  if (lower === 'sudo') {
    out(T.sudo, 'error');
    return;
  }
  const command = lookup.get(lower);
  if (command) {
    command.run(out, args);
    return;
  }
  const guess = closest(lower);
  out(guess ? T.suggest(name, guess) : T.unknown(name), 'error');
};

/* ---------- abertura e fechamento animados ---------- */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// a mensagem de boas-vindas é digitada letra por letra
const typeLine = (text, kind) => {
  if (reduceMotion) {
    out(text, kind);
    return;
  }
  const line = document.createElement('p');
  line.className = `term-line is-typing${kind ? ` is-${kind}` : ''}`;
  log.append(line);
  let i = 0;
  const step = () => {
    i += 2;
    line.textContent = text.slice(0, i);
    if (i < text.length) setTimeout(step, 16);
    else line.classList.remove('is-typing');
  };
  setTimeout(step, 380);
};

// espera a animação da própria janela acabar (as dos filhos também disparam animationend)
const afterAnimation = (done) => {
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    dialog.removeEventListener('animationend', onEnd);
    done();
  };
  const onEnd = (event) => {
    if (event.target === dialog) finish();
  };
  dialog.addEventListener('animationend', onEnd);
  setTimeout(finish, 500);
};

function open() {
  if (dialog.open && !dialog.classList.contains('is-closing')) return;
  dialog.classList.remove('is-closing');
  if (!dialog.open) dialog.showModal();
  if (!log.childElementCount) typeLine(T.welcome, 'muted');
  input.focus();
}

function close() {
  if (!dialog.open || dialog.classList.contains('is-closing')) return;
  if (reduceMotion) {
    dialog.close();
    return;
  }
  // a janela se recolhe numa linha e apaga, como um monitor antigo desligando
  dialog.classList.add('is-closing');
  afterAnimation(() => {
    if (!dialog.classList.contains('is-closing')) return;
    dialog.classList.remove('is-closing');
    dialog.close();
  });
}

// Esc também usa a animação de fechar
dialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  close();
});

$('.term-form', dialog).addEventListener('submit', (event) => {
  event.preventDefault();
  run(input.value);
  input.value = '';
});

input.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowUp' && history.length) {
    event.preventDefault();
    cursor = Math.max(0, cursor - 1);
    input.value = history[cursor];
  } else if (event.key === 'ArrowDown' && history.length) {
    event.preventDefault();
    cursor = Math.min(history.length, cursor + 1);
    input.value = history[cursor] ?? '';
  } else if (event.key === 'Tab') {
    // completa o comando (ou o nome do projeto)
    event.preventDefault();
    const parts = input.value.split(' ');
    const pool = parts.length > 1 && lookup.get(parts[0].toLowerCase()) === commands.project
      ? projects().map((p) => p.id)
      : [...lookup.keys()];
    const last = parts[parts.length - 1].toLowerCase();
    const match = pool.find((name) => name.startsWith(last));
    if (match) {
      parts[parts.length - 1] = match;
      input.value = `${parts.join(' ')}${parts.length === 1 ? ' ' : ''}`;
    }
  }
});

$('.term-close', dialog).addEventListener('click', close);
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) close();
});

// atalhos: Ctrl+K (⌘K no Mac), o mesmo padrão do GitHub e do VS Code, e a crase.
// No teclado brasileiro a crase é tecla de acento, por isso o Ctrl+K é o principal.
const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
document.addEventListener('keydown', (event) => {
  const combo = (event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k';
  const backtick = event.key === '`' && !event.ctrlKey && !event.metaKey && !event.altKey;
  if (!combo && !backtick) return;
  const typing = event.target.closest?.('input, textarea, [contenteditable="true"]');
  if (backtick && typing && !dialog.contains(event.target)) return;
  event.preventDefault();
  if (dialog.open && !dialog.classList.contains('is-closing')) close();
  else open();
});

// mostra o atalho certo para o sistema (⌘K no Mac, Ctrl K nos outros)
$$('.term-shortcut').forEach((kbd) => { kbd.textContent = mac ? '⌘K' : 'Ctrl K'; });
$$('.terminal-toggle--icon[data-tip]').forEach((button) => { button.dataset.tip = `Terminal · ${mac ? '⌘K' : 'Ctrl K'}`; });

$$('.terminal-toggle').forEach((button) => button.addEventListener('click', open));

// link direto, usado no perfil do GitHub: /#terminal abre o terminal e /#terminal=projetos já roda o comando
const openFromLink = () => {
  const match = location.hash.match(/^#terminal(?:=([a-z?]+))?$/i);
  if (!match) return;
  window.history.replaceState(null, '', location.pathname + location.search);
  open();
  if (match[1]) setTimeout(() => run(match[1]), reduceMotion ? 0 : 900);
};
openFromLink();
window.addEventListener('hashchange', openFromLink);
