/** Contagem de visitas no GoatCounter: sem cookies e sem dados pessoais. Os nomes dos eventos são os do site
    anterior, para o histórico continuar. Só conta no endereço público: nada em servidor local nem em prévia. */

interface Hit {
  path: string;
  title: string;
  event?: boolean;
}

declare global {
  interface Window {
    goatcounter?: { no_onload?: boolean; count?: (hit: Hit) => void };
  }
}

const endpoint: string = import.meta.env.VITE_GOATCOUNTER ?? '';
const enabled = endpoint !== '' && location.origin === import.meta.env.VITE_SITE_URL;
/** O que acontece antes de o script chegar. */
const queue: Hit[] = [];

function send(hit: Hit) {
  if (!enabled) return;
  if (window.goatcounter?.count) window.goatcounter.count(hit);
  else queue.push(hit);
}

export function startAnalytics(): void {
  if (!enabled) return;
  // quem conta as páginas é countPage, porque trocar de página aqui não recarrega o site
  window.goatcounter = { no_onload: true };
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.dataset.goatcounter = endpoint;
  script.addEventListener('load', () => queue.splice(0).forEach(send));
  document.head.append(script);
  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a') : null;
    const hit = link && clickOn(link.getAttribute('href') ?? '');
    if (hit) send({ path: hit[0], title: hit[1], event: true });
  });
}

export function countPage(pathname: string): void {
  // /projetos/x e /projetos/x/ são a mesma página
  send({ path: pathname.replace(/\/?$/, '/'), title: document.title });
}

/** Os cliques que mostram interesse. */
function clickOn(href: string): [path: string, title: string] | null {
  if (href.includes('CV_TI_THIAGO_BRITO.pdf')) return ['clique/curriculo', 'Currículo aberto'];
  if (href.endsWith('#resumo')) return ['clique/resumo', 'Resumo para recrutadores'];
  if (href.startsWith('mailto:')) return ['clique/email', 'E-mail'];
  if (href.includes('wa.me')) return ['clique/whatsapp', 'WhatsApp'];
  if (href.includes('linkedin.com')) return ['clique/linkedin', 'LinkedIn'];
  if (href.includes('github.com')) return [`clique/github${href.replace(/^.*github\.com/, '')}`, `GitHub: ${href}`];
  if (href.includes('onrender.com')) return ['clique/api-ao-vivo', 'API de Cadastro ao vivo'];
  if (href.includes('github.io/sistema-pagamentos')) return ['clique/demo-pagamentos', 'Demo do Sistema de Pagamentos'];
  if (href.includes('github.io/ponto-eletronico')) return ['clique/demo-ponto', 'Demo do Ponto Eletrônico'];
  if (href.includes('perfumai.')) return ['clique/perfumaria-3d', 'Site da Perfumaria 3D'];
  if (href.includes('vinivinhos.com.br')) return ['clique/vinivinhos', 'Site da Vini Vinhos'];
  if (href.includes('github.io/doces-da-manu-3d')) return ['clique/doces-da-manu-3d', 'Site Doces da Manu em 3D'];
  if (href.includes('github.io/doces-da-manu')) return ['clique/doces-da-manu', 'Site Doces da Manu'];
  return null;
}
