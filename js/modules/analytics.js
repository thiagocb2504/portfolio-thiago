/* =========================
   ESTATÍSTICAS DE VISITA (GoatCounter)
   Sem cookies e sem dados pessoais: conta visitas e alguns cliques que
   interessam (projetos abertos, currículo, contato). Fica desligado enquanto
   GOATCOUNTER estiver vazio, e nunca conta acessos do servidor local.
========================= */

// endereço de contagem da conta, ex.: 'https://thiagobrito.goatcounter.com/count'
const GOATCOUNTER = 'https://thiagobrito.goatcounter.com/count';

const local = ['localhost', '127.0.0.1', ''].includes(location.hostname);

if (GOATCOUNTER && !local) {
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.dataset.goatcounter = GOATCOUNTER;
  document.head.append(script);

  // eventos que acontecem antes do script chegar ficam na fila
  const queue = [];
  const send = (path, title) => {
    const event = { path, title: title || path, event: true };
    if (window.goatcounter?.count) window.goatcounter.count(event);
    else queue.push(event);
  };
  script.addEventListener('load', () => {
    queue.splice(0).forEach((event) => window.goatcounter?.count?.(event));
  });

  const lang = document.documentElement.lang === 'en' ? 'en' : 'pt';

  // projetos abertos (pelo card ou pela órbita, que clica no mesmo botão)
  document.querySelectorAll('.pcard').forEach((card) => {
    card.querySelector('.pcard-open')?.addEventListener('click', () => {
      send(`projeto/${card.dataset.project}`, `Projeto aberto: ${card.dataset.project} (${lang})`);
    });
  });

  // cliques em links que mostram interesse
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (href.includes('CV_TI_THIAGO_BRITO.pdf') && link.hasAttribute('download')) send('clique/curriculo-baixar', 'Currículo baixado');
    else if (href.includes('CV_TI_THIAGO_BRITO.pdf')) send('clique/curriculo', 'Currículo aberto');
    else if (href.endsWith('.vcf')) send('clique/vcard', 'Contato salvo na agenda');
    else if (href.startsWith('mailto:')) send('clique/email', 'E-mail');
    else if (href.includes('wa.me')) send('clique/whatsapp', 'WhatsApp');
    else if (href.includes('linkedin.com')) send('clique/linkedin', 'LinkedIn');
    else if (href.includes('github.com')) send(`clique/github${href.replace(/^.*github\.com/, '')}`, `GitHub: ${href}`);
    else if (href.includes('onrender.com')) send('clique/api-ao-vivo', 'API de Cadastro ao vivo');
    else if (href.includes('github.io/sistema-pagamentos')) send('clique/demo-pagamentos', 'Demo do Sistema de Pagamentos');
    else if (href.includes('vinivinhos.com.br')) send('clique/vinivinhos', 'Site da Vini Vinhos');
    else if (href.includes('github.io/doces-da-manu')) send('clique/doces-da-manu', 'Site Doces da Manu');
    else if (link.closest('.lang-switch')) send(`idioma/${link.textContent.trim().toLowerCase()}`, `Idioma: ${link.textContent.trim()}`);
  });

  // certificado ampliado
  const certDialog = document.querySelector('#cert-dialog');
  if (certDialog) {
    new MutationObserver(() => {
      if (!certDialog.open) return;
      const title = certDialog.querySelector('.cert-figure-title')?.textContent || '';
      send(`certificado/${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`, `Certificado: ${title}`);
    }).observe(certDialog, { attributes: true, attributeFilter: ['open'] });
  }

  // copiou o e-mail
  document.querySelector('.copy-btn')?.addEventListener('click', () => send('clique/copiar-email', 'E-mail copiado'));
}
