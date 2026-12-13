/* =========================
   PAGAMENTO AO VIVO
   No estudo de caso do Sistema de Pagamentos, o formulário roda o fluxo de verdade
   (js/components/payment-flow.js) e anima cada etapa: a corrente de validação, a Factory,
   a Strategy e, no PayPal, o Adapter. Se uma validação recusa, a esteira para ali.

   A janela de projeto é montada a partir de um <template> a cada abertura, então os
   eventos são ouvidos no documento.
========================= */

import { processarPagamento } from '../components/payment-flow.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reduced ? 0 : ms));

// em qual nó da esteira cada linha do console acende
function stepOf(linha) {
  if (linha.padrao === 'chain' || linha.padrao === 'factory') return linha.origem;
  if (linha.padrao === 'strategy') return 'strategy';
  if (linha.padrao === 'adapter') return 'adapter';
  if (linha.mensagem.startsWith('✓ Pagamento concluído')) return 'ok';
  return null;
}

let run = 0;

async function play(section) {
  const form = section.querySelector('.payflow-form');
  const track = section.querySelector('.payflow-track');
  const log = section.querySelector('.payflow-log');
  const data = new FormData(form);
  const metodo = String(data.get('metodo'));
  const pedido = {
    cliente: String(data.get('cliente') ?? ''),
    valor: Number(data.get('valor')),
    metodo
  };
  const resultado = processarPagamento(pedido, Number(data.get('saldo')));

  const id = ++run;
  const nodes = [...track.children];
  nodes.forEach((li) => li.classList.remove('is-on', 'is-fail', 'is-off'));
  track.classList.toggle('has-adapter', metodo === 'PAYPAL');
  track.dataset.result = '';
  log.replaceChildren();

  for (const linha of resultado.linhas) {
    if (id !== run) return; // outro pagamento começou: este para
    const step = stepOf(linha);
    await wait(step ? 320 : 110);
    if (id !== run) return;

    const p = document.createElement('p');
    p.className = `is-${linha.nivel}`;
    const tag = document.createElement('span');
    tag.textContent = `[${linha.padrao}]`;
    p.append(tag, ` ${linha.origem}: ${linha.mensagem}`);
    log.append(p);
    log.scrollTop = log.scrollHeight;

    if (step) track.querySelector(`[data-step="${step}"]`)?.classList.add('is-on');
  }

  if (!resultado.aprovado) {
    const failed = track.querySelector(`[data-step="${resultado.falhouEm}"]`);
    failed?.classList.add('is-fail');
    // o que vem depois da etapa que recusou nem chega a rodar
    let after = false;
    nodes.forEach((li) => {
      if (li === failed) after = true;
      else if (after) li.classList.add('is-off');
    });
  }
  track.dataset.result = resultado.aprovado ? 'ok' : 'fail';
}

document.addEventListener('submit', (event) => {
  const form = event.target.closest('.payflow-form');
  if (!form) return;
  event.preventDefault();
  play(form.closest('.payflow'));
});

// cenários prontos: preenchem o formulário e já rodam
document.addEventListener('click', (event) => {
  const preset = event.target.closest('.payflow-preset');
  if (!preset) return;
  const section = preset.closest('.payflow');
  const form = section.querySelector('.payflow-form');
  ['cliente', 'valor', 'saldo', 'metodo'].forEach((name) => {
    form.elements[name].value = preset.dataset[name];
  });
  play(section);
});
