/* =========================
   PAYMENT FLOW
   O fluxo do Sistema de Pagamentos (github.com/thiagocb2504/sistema-pagamentos-design-patterns),
   portado do Java para JavaScript com as mesmas classes e mensagens, como a versão em
   TypeScript que o simulador do projeto usa quando a API Spring Boot não está no ar.

   processarPagamento({ cliente, valor, metodo }, saldoDisponivel)
     → { aprovado, motivo?, falhouEm?, linhas: [{ padrao, origem, mensagem, nivel }] }
========================= */

const brl = (valor) => valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// faz o papel da classe Saida do Java: guarda cada linha com o padrão que a escreveu
class Console {
  constructor() {
    this.linhas = [];
  }

  log(padrao, origem, mensagem) {
    const nivel = mensagem.startsWith('✓') ? 'sucesso'
      : mensagem.startsWith('✗') || mensagem.startsWith('Motivo:') ? 'erro'
        : 'info';
    this.linhas.push({ padrao, origem, mensagem, nivel });
  }
}

/* ---------- chain: valor → cliente → saldo ---------- */

class ValidadorPagamento {
  constructor(console) {
    this.console = console;
    this.proximo = null;
  }

  definirProximo(proximo) {
    this.proximo = proximo;
    return proximo;
  }

  validar(pagamento) {
    this.validarAtual(pagamento);
    this.proximo?.validar(pagamento);
  }
}

class ValorValidator extends ValidadorPagamento {
  validarAtual(pagamento) {
    if (!(pagamento.valor > 0)) throw new Error('O valor do pagamento deve ser maior que zero.');
    this.console.log('chain', 'ValorValidator', '✓ Valor validado.');
  }
}

class ClienteValidator extends ValidadorPagamento {
  validarAtual(pagamento) {
    if (!pagamento.cliente || !pagamento.cliente.trim()) throw new Error('Cliente não informado.');
    this.console.log('chain', 'ClienteValidator', '✓ Cliente validado.');
  }
}

class SaldoValidator extends ValidadorPagamento {
  constructor(console, saldoDisponivel) {
    super(console);
    this.saldoDisponivel = saldoDisponivel;
  }

  validarAtual(pagamento) {
    if (pagamento.valor > this.saldoDisponivel) {
      throw new Error(`Saldo insuficiente. Saldo disponível: R$ ${brl(this.saldoDisponivel)}`);
    }
    this.console.log('chain', 'SaldoValidator', '✓ Saldo validado.');
  }
}

/* ---------- adapter: o gateway do PayPal tem outra interface ---------- */

class GatewayPayPal {
  constructor(console) {
    this.console = console;
  }

  sendPayment(amount, customerName) {
    this.console.log('adapter', 'GatewayPayPal', 'Conectando ao gateway externo do PayPal...');
    this.console.log('adapter', 'GatewayPayPal', `PayPal: pagamento de USD ${brl(amount)} processado para ${customerName}.`);
    this.console.log('adapter', 'GatewayPayPal', 'Pagamento aprovado pelo PayPal.');
  }
}

class PayPalAdapter {
  constructor(console) {
    this.gateway = new GatewayPayPal(console);
  }

  processarPagamento(valor, cliente) {
    this.gateway.sendPayment(valor, cliente);
  }
}

/* ---------- strategy: um meio de pagamento por classe ---------- */

const ESTRATEGIAS = {
  PIX: ['PagamentoPix', (c, p) => {
    c.log('strategy', 'PagamentoPix', 'Processando pagamento via PIX...');
    c.log('strategy', 'PagamentoPix', `PIX de R$ ${brl(p.valor)} realizado para ${p.cliente}.`);
  }],
  CARTAO: ['PagamentoCartao', (c, p) => {
    c.log('strategy', 'PagamentoCartao', 'Processando pagamento via cartão...');
    c.log('strategy', 'PagamentoCartao', `Pagamento de R$ ${brl(p.valor)} realizado no cartão para ${p.cliente}.`);
  }],
  BOLETO: ['PagamentoBoleto', (c, p) => {
    c.log('strategy', 'PagamentoBoleto', 'Gerando boleto...');
    c.log('strategy', 'PagamentoBoleto', 'Boleto gerado com sucesso.');
    c.log('strategy', 'PagamentoBoleto', 'Código: 34191.79001 01043.510047 91020.150008 1');
    c.log('strategy', 'PagamentoBoleto', `Valor: R$ ${brl(p.valor)}`);
  }],
  PAYPAL: ['PagamentoPayPal', (c, p) => {
    c.log('strategy', 'PagamentoPayPal', 'Processando pagamento via PayPal...');
    new PayPalAdapter(c).processarPagamento(p.valor, p.cliente);
  }]
};

/* ---------- factory: pede "PIX", recebe a estratégia certa ---------- */

const PagamentoFactory = {
  criar(metodo, console) {
    if (!metodo || !metodo.trim()) throw new Error('Método de pagamento não informado.');
    const found = ESTRATEGIAS[metodo.toUpperCase()];
    if (!found) throw new Error(`Método de pagamento inválido: ${metodo}`);
    console.log('factory', 'PagamentoFactory', `criar("${metodo}") → new ${found[0]}()`);
    return { pagar: (pagamento) => found[1](console, pagamento) };
  }
};

export const METODOS = Object.keys(ESTRATEGIAS);
export const ETAPAS = ['ValorValidator', 'ClienteValidator', 'SaldoValidator', 'PagamentoFactory'];

export function processarPagamento({ cliente, valor, metodo }, saldoDisponivel) {
  const console = new Console();
  const pagamento = { cliente, valor, metodo };
  const valorTexto = Number.isInteger(valor) ? valor.toFixed(1) : String(valor);

  console.log('sistema', 'ProcessadorPagamento', 'Pagamento solicitado:');
  console.log('sistema', 'ProcessadorPagamento', `Pagamento{cliente='${cliente}', valor=${valorTexto}, metodo='${metodo}'}`);

  const valorValidator = new ValorValidator(console);
  valorValidator
    .definirProximo(new ClienteValidator(console))
    .definirProximo(new SaldoValidator(console, saldoDisponivel));

  try {
    console.log('sistema', 'ProcessadorPagamento', 'Validando pagamento...');
    valorValidator.validar(pagamento);
    console.log('sistema', 'ProcessadorPagamento', '✓ Todas as validações foram aprovadas.');

    const metodoPagamento = PagamentoFactory.criar(metodo, console);
    console.log('sistema', 'ProcessadorPagamento', 'Processando pagamento...');
    metodoPagamento.pagar(pagamento);

    console.log('sistema', 'ProcessadorPagamento', '✓ Pagamento concluído com sucesso!');
    return { aprovado: true, linhas: console.linhas };
  } catch (e) {
    const motivo = e instanceof Error ? e.message : String(e);
    console.log('sistema', 'ProcessadorPagamento', '✗ Pagamento recusado.');
    console.log('sistema', 'ProcessadorPagamento', `Motivo: ${motivo}`);
    // a primeira etapa que não escreveu nada é onde o fluxo parou
    const falhouEm = ETAPAS.find((etapa) => !console.linhas.some((l) => l.origem === etapa));
    return { aprovado: false, motivo, falhouEm, linhas: console.linhas };
  }
}
