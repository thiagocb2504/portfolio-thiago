import { both, type Source } from '@/i18n/locale';

export interface Picture {
  src: string;
  srcSet: string;
  alt: string;
  width: number;
  height: number;
  /** Só nos renders 3D: folhas de quadros que o Object3D anima. */
  frames?: { turn: string; action: string; mini: string };
  /** Só nas capas dos destaques: gravação curta do projeto em uso, com o mesmo nome da capa (960 × 462, sem som). */
  video?: string;
}

export interface ProjectLink {
  label: string;
  href: string;
  note?: string;
}

export interface CaseStudy {
  problem: string;
  decisions: { title: string; text: string }[];
  result: string;
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  /** `null` quando o ano não foi confirmado: a página não mostra nada no lugar. */
  year: number | null;
  summary: string;
  stack: string[];
  /** Em destaque aparece grande na página inicial; os outros entram na lista. */
  featured: boolean;
  /** A primeira é a capa. */
  images: Picture[];
  live?: ProjectLink;
  code: ProjectLink[];
  /** Sem estudo de caso, o projeto não ganha página própria. */
  caseStudy?: CaseStudy;
}

const files = import.meta.glob<string>('../assets/projetos/*.webp', { eager: true, import: 'default' });
const videos = import.meta.glob<string>('../assets/projetos/*.mp4', { eager: true, import: 'default', query: '?url' });

/** Imagem gerada por tools/projetos.py: captura em duas larguras ou render 3D em uma. */
function picture(name: string, alt: Source<string>): Source<Picture> {
  const at = (width: number) => files[`../assets/projetos/${name}-${width}.webp`] ?? '';
  if (name.endsWith('-3d')) {
    const sheet = (kind: string) => files[`../assets/projetos/${name}-${kind}.webp`] ?? '';
    const frames = { turn: sheet('giro'), action: sheet('acao'), mini: sheet('mini') };
    return { src: at(640), srcSet: `${at(640)} 640w`, alt, width: 640, height: 337, frames };
  }
  return { src: at(1200), srcSet: `${at(800)} 800w, ${at(1200)} 1200w`, alt, width: 1200, height: 577, video: videos[`../assets/projetos/${name}.mp4`] };
}

/** Na ordem em que aparecem no site. */
export const projects = both<Project[]>([
  {
    slug: 'vini-vinhos',
    title: 'Vini Vinhos',
    category: { pt: 'Site e painel', en: 'Website and admin' },
    year: 2026,
    summary: {
      pt: 'O site oficial da loja de vinhos do meu pai, na Asa Norte, em Brasília. Ele mantém o catálogo sozinho, por um painel ligado a uma planilha.',
      en: 'The official website of my father’s wine store in Asa Norte, Brasília. He keeps the catalog up to date himself, through a panel connected to a spreadsheet.',
    },
    stack: ['HTML', 'CSS', 'JavaScript', 'Google Apps Script', 'Google Sheets', 'Cloudflare Pages'],
    featured: true,
    images: [
      picture('vinivinhos-inicio', {
        pt: 'Página inicial do site da Vini Vinhos, com uma foto da loja ao fundo',
        en: 'Home page of the Vini Vinhos website, with a photo of the store in the background',
      }),
      picture('vinivinhos-catalogo', {
        pt: 'Catálogo com busca, filtros por país, preço e tipo e cartões de garrafas',
        en: 'Catalog with search, filters by country, price and type, and bottle cards',
      }),
      picture('vinivinhos-lista', {
        pt: 'Lista de pedido aberta ao lado do catálogo, com três vinhos, as quantidades e o total estimado',
        en: 'Order list open beside the catalog, with three wines, their quantities and the estimated total',
      }),
      picture('vinivinhos-painel', {
        pt: 'Painel da loja editando um vinho: foto, uma taça que mostra se o cadastro está completo e os campos',
        en: 'Store panel editing a wine: photo, a glass that shows whether the entry is complete, and the fields',
      }),
      picture('vinivinhos-claro', {
        pt: 'O mesmo catálogo no tema claro, com cinco garrafas na abertura',
        en: 'The same catalog in the light theme, with five bottles at the top',
      }),
    ],
    live: { label: { pt: 'Abrir o site', en: 'Visit the site' }, href: 'https://vinivinhos.com.br/' },
    code: [],
    caseStudy: {
      problem: {
        pt: 'A loja do meu pai precisava de um site em que ele mesmo, sem saber programar, mantivesse o catálogo atualizado, sem pagar servidor nem banco de dados.',
        en: 'My father’s store needed a website where he himself, without knowing how to code, could keep the catalog up to date, without paying for a server or a database.',
      },
      decisions: [
        {
          title: { pt: 'Planilha do Google como banco', en: 'Google Sheets as the database' },
          text: {
            pt: 'Ele já sabe usar planilha. Um Apps Script confere o acesso antes de cada alteração e guarda numa lixeira o vinho removido.',
            en: 'He already knows how to use spreadsheets. An Apps Script checks access before every change and keeps removed wines in a trash.',
          },
        },
        {
          title: { pt: 'Site estático no Cloudflare Pages', en: 'Static site on Cloudflare Pages' },
          text: {
            pt: 'Rápido e sem servidor para manter; uma Pages Function gera a prévia de cada vinho no WhatsApp.',
            en: 'Fast and with no server to maintain; a Pages Function generates the WhatsApp preview for each wine.',
          },
        },
        {
          title: { pt: 'Pedido pelo WhatsApp', en: 'Orders through WhatsApp' },
          text: {
            pt: 'É o canal que a loja já usa para vender. O cliente monta uma lista e envia tudo numa mensagem só, sem checkout.',
            en: 'It’s the channel the store already sells through. Customers build a list and send it all in one message, with no checkout.',
          },
        },
        {
          title: { pt: 'Fotos tratadas no navegador', en: 'Photos processed in the browser' },
          text: {
            pt: 'O painel converte para WebP e tira o fundo, e o catálogo fica padronizado sem editor de imagem.',
            en: 'The panel converts them to WebP and removes the background, so the catalog stays consistent without an image editor.',
          },
        },
        {
          title: { pt: 'Painel para o dia a dia', en: 'A panel for everyday use' },
          text: {
            pt: 'Preço e estoque mudam na própria lista, e o cadastro mostra o que falta para o vinho aparecer no site.',
            en: 'Price and stock change right in the list, and each entry shows what is missing for the wine to appear on the site.',
          },
        },
        {
          title: { pt: 'Animações sem biblioteca', en: 'Animations with no library' },
          text: {
            pt: 'O catálogo sobe em onda e a garrafa voa até a lista, só com CSS e JavaScript, e o site respeita quem pede menos movimento.',
            en: 'The catalog rises in a wave and the bottle flies to the list, using only CSS and JavaScript, and the site respects reduced-motion settings.',
          },
        },
      ],
      result: {
        pt: 'O site oficial está no ar e é usado no dia a dia. Meu pai cadastra e edita os vinhos sozinho, e os destaques da página inicial seguem os vinhos mais pedidos.',
        en: 'The official website is live and used every day. My father adds and edits the wines himself, and the home page highlights follow the most ordered wines.',
      },
    },
  },
  {
    slug: 'ponto-eletronico',
    title: { pt: 'Ponto Eletrônico', en: 'Time Clock System' },
    category: { pt: 'Sistema web', en: 'Web system' },
    year: 2026,
    summary: {
      pt: 'Registro de jornada para várias empresas, com login pelo rosto no navegador, painel do RH e banco de horas.',
      en: 'Time tracking for multiple companies, with face login in the browser, an HR panel and an hour bank.',
    },
    stack: ['Java 21', 'Spring Boot', 'PostgreSQL', 'Flyway', 'React', 'TypeScript', 'MediaPipe', 'Docker'],
    featured: true,
    images: [
      picture('ponto-rh', {
        pt: 'Painel do RH de uma empresa fictícia: 7 de 8 pessoas na jornada agora, lembretes da equipe e a situação de cada colaborador',
        en: 'HR panel of a fictional company: 7 of 8 people on the clock right now, team reminders and the status of each employee',
      }),
      picture('ponto-colaborador', {
        pt: 'Tela de bater ponto, com o relógio, o botão de registrar entrada e o resumo das horas do dia',
        en: 'Clock-in screen, with the clock, the button to register arrival and the summary of the day’s hours',
      }),
      picture('ponto-atividade', {
        pt: 'Tela de atividade, com o tempo ativo e ocioso da equipe na semana e a barra de cada pessoa',
        en: 'Activity screen, with the team’s active and idle time in the week and a bar for each person',
      }),
    ],
    live: {
      label: { pt: 'Abrir a demonstração', en: 'Open the demo' },
      href: 'https://thiagocb2504.github.io/ponto-eletronico/',
      note: {
        pt: 'Empresa e pessoas fictícias. Os dados ficam só no seu navegador.',
        en: 'Fictional company and people. The data stays in your browser. In Portuguese.',
      },
    },
    code: [
      { label: { pt: 'Código', en: 'Code' }, href: 'https://github.com/thiagocb2504/ponto-eletronico' },
    ],
    caseStudy: {
      problem: {
        pt: 'Registrar a jornada de várias empresas no mesmo sistema, sem instalar nada nas máquinas, seguindo a Portaria 671 e a LGPD.',
        en: 'Recording working hours for several companies in one system, with nothing to install on the machines, following Brazil’s time clock rules (Portaria 671) and data protection law (LGPD).',
      },
      decisions: [
        {
          title: { pt: 'O rosto não sai do computador', en: 'The face never leaves the computer' },
          text: {
            pt: 'O reconhecimento roda no navegador. A API recebe só um vetor de 128 números, guardado cifrado; nenhuma imagem é gravada ou enviada.',
            en: 'Recognition runs in the browser. The API receives only a vector of 128 numbers, stored encrypted; no image is saved or sent.',
          },
        },
        {
          title: { pt: 'Marcação que ninguém altera', en: 'Records nobody can change' },
          text: {
            pt: 'O próprio PostgreSQL impede editar ou apagar um registro. Correção aprovada pelo RH entra à parte, e o original continua guardado.',
            en: 'PostgreSQL itself blocks editing or deleting a record. Corrections approved by HR are stored separately, and the original is kept.',
          },
        },
        {
          title: { pt: 'Queda de internet sem ponto duplicado', en: 'No duplicate records when the connection drops' },
          text: {
            pt: 'Cada marcação ganha um identificador no clique e espera numa fila no navegador. Reenviar não cria outra.',
            en: 'Each record gets an identifier at the click and waits in a queue in the browser. Sending it again doesn’t create another one.',
          },
        },
        {
          title: { pt: 'Uma empresa nunca vê a outra', en: 'One company never sees another' },
          text: {
            pt: 'A empresa vem sempre do token de acesso, nunca do que o navegador pede. Um teste percorre as rotas com ids de outra empresa.',
            en: 'The company always comes from the access token, never from what the browser asks for. A test goes through the routes with ids from another company.',
          },
        },
      ],
      result: {
        pt: 'O código está pronto, com 140 testes no backend e 86 na interface, e uma demonstração que abre sem cadastro. O próximo passo é um piloto com uso real.',
        en: 'The code is ready, with 140 backend tests and 86 on the interface, plus a demo that opens without signing up. The next step is a pilot with real use.',
      },
    },
  },
  {
    slug: 'doces-da-manu',
    title: 'Doces da Manu',
    category: { pt: 'Site de divulgação', en: 'Promotional website' },
    year: 2026,
    summary: {
      pt: 'Site de uma confeitaria de Brasília, em 2D e em 3D: mostra os doces, divulga as encomendas para festas e leva direto ao WhatsApp.',
      en: 'Website for a bakery in Brasília, in 2D and in 3D: it shows the sweets, promotes party orders and takes customers straight to WhatsApp.',
    },
    stack: ['Next.js', 'React', 'TypeScript', 'React Three Fiber', 'Blender', 'Tailwind CSS', 'Vitest', 'Playwright'],
    featured: true,
    images: [
      picture('doces-barraca', {
        pt: 'Versão 3D: a barraca da Manu num campo ao pôr do sol, com bandeirinhas, girassóis e a mesa de doces',
        en: '3D version: Manu’s stall in a field at sunset, with bunting, sunflowers and the table of sweets',
      }),
      picture('doces-mesa', {
        pt: 'Versão 3D: a câmera perto da mesa, com a lista de doces e o beijinho escolhido',
        en: '3D version: the camera close to the table, with the list of sweets and one of them selected',
      }),
      picture('doces-inicio', {
        pt: 'Versão 2D: abertura do site Manu Doces Gourmet, com o título Doces que aquecem o coração e a foto da barraca',
        en: '2D version: opening of the Manu Doces Gourmet website, with a headline about sweets that warm the heart and a photo of the stall',
      }),
      picture('doces-manu', {
        pt: 'Seção A Manu por trás de cada doce, com fotos em polaroid da barraca e do quiosque',
        en: 'Section about Manu, with polaroid photos of the stall and the kiosk',
      }),
      picture('doces-festas', {
        pt: 'Seção de festas, com bandeirinhas juninas, uma maçã do amor e um carrossel de fotos dos doces',
        en: 'Party section, with festa junina bunting, a candy apple and a carousel of photos of the sweets',
      }),
    ],
    live: { label: { pt: 'Abrir em 3D', en: 'Open in 3D' }, href: 'https://thiagocb2504.github.io/doces-da-manu-3d/' },
    code: [
      { label: { pt: 'Versão 2D', en: '2D version' }, href: 'https://thiagocb2504.github.io/doces-da-manu/' },
      { label: { pt: 'Código 3D', en: '3D code' }, href: 'https://github.com/thiagocb2504/doces-da-manu-3d' },
      { label: { pt: 'Código 2D', en: '2D code' }, href: 'https://github.com/thiagocb2504/doces-da-manu' },
    ],
    caseStudy: {
      problem: {
        pt: 'A Manu vende doces gourmet em barracas de festa junina e num quiosque em Brasília. Faltava um lugar para mostrar os doces, divulgar as encomendas para festas e levar o cliente direto para o WhatsApp.',
        en: 'Manu sells gourmet sweets at festa junina stalls and at a kiosk in Brasília. There was no place to show the sweets, promote party orders and take customers straight to WhatsApp.',
      },
      decisions: [
        {
          title: { pt: 'A rolagem guia a câmera', en: 'Scrolling guides the camera' },
          text: {
            pt: 'Na versão 3D, cada seção é uma parada: a câmera chega à barraca, passa pela mesa de doces e o dia anoitece junto.',
            en: 'In the 3D version, each section is a stop: the camera reaches the stall, moves past the table of sweets, and day turns to night along the way.',
          },
        },
        {
          title: { pt: 'Barraca modelada por código', en: 'A stall modeled with code' },
          text: {
            pt: 'Scripts montam a barraca no Blender. O modelo vai compactado para o site, com uma versão mais leve no celular.',
            en: 'Scripts build the stall in Blender. The model is compressed for the site, with a lighter version on phones.',
          },
        },
        {
          title: { pt: 'Next.js com exportação estática', en: 'Next.js with static export' },
          text: {
            pt: 'O site vira arquivos prontos e fica no GitHub Pages, sem servidor para manter.',
            en: 'The site becomes ready-made files hosted on GitHub Pages, with no server to maintain.',
          },
        },
        {
          title: { pt: 'Testes antes de publicar', en: 'Tests before publishing' },
          text: {
            pt: 'A cada push, o GitHub Actions roda os testes e só publica se todos passarem.',
            en: 'On every push, GitHub Actions runs the tests and only publishes if they all pass.',
          },
        },
        {
          title: { pt: 'Imagens leves', en: 'Lightweight images' },
          text: {
            pt: 'Um script gera cada foto em AVIF e WebP em três tamanhos, e o navegador baixa só o que precisa.',
            en: 'A script generates each photo in AVIF and WebP at three sizes, and the browser downloads only what it needs.',
          },
        },
        {
          title: { pt: 'Conteúdo separado do layout', en: 'Content separate from layout' },
          text: {
            pt: 'Textos, doces e contatos ficam num lugar só, então dá para mudar o cardápio sem mexer nos componentes.',
            en: 'Texts, sweets and contacts live in one place, so the menu can change without touching the components.',
          },
        },
      ],
      result: {
        pt: 'Duas versões no ar com a cara da confeitaria: a 2D, com títulos de chocolate e abelhas que reagem ao mouse, e a 3D, que leva o visitante até a barraca, do pôr do sol à noite de São João.',
        en: 'Two live versions that match the bakery’s personality: the 2D one, with chocolate headings and bees that react to the mouse, and the 3D one, which takes visitors to the stall, from sunset to a festa junina night.',
      },
    },
  },
  {
    slug: 'perfumaria-3d',
    title: { pt: 'Perfumaria 3D', en: '3D Perfumery' },
    category: { pt: 'Site e loja de demonstração', en: 'Website and demo store' },
    year: 2026,
    summary: {
      pt: 'O Perfumaí, uma perfumaria de nicho fictícia: 11 frascos modelados no Blender e uma loja completa, em que nenhuma venda é feita.',
      en: 'Perfumaí, a fictional niche perfumery: 11 bottles modeled in Blender and a complete store where no real sale is made.',
    },
    stack: ['React', 'Three.js', 'GSAP', 'Blender', 'Python', 'TypeScript', 'Hono', 'Cloudflare Workers', 'D1', 'Stripe'],
    featured: true,
    images: [
      picture('perfumaria-inicio', {
        pt: 'Abertura do Perfumaí, com frascos, lavanda e o carrossel em arco com as casas de perfume',
        en: 'Opening of Perfumaí, with bottles, lavender and the arched carousel of perfume houses',
      }),
      picture('perfumaria-casa', {
        pt: 'Página de uma casa, com o frasco em 3D sobre um bloco de mármore e a tampa ao lado',
        en: 'Page of a perfume house, with the 3D bottle on a marble block and its cap beside it',
      }),
      picture('perfumaria-loja', {
        pt: 'Loja de demonstração com 110 perfumes, busca e filtros por casa, nota olfativa e preço',
        en: 'Demo store with 110 perfumes, search and filters by house, scent note and price',
      }),
    ],
    live: {
      label: { pt: 'Abrir o site', en: 'Visit the site' },
      href: 'https://perfumai.thiagodacostab2504.workers.dev/',
      note: {
        pt: 'Projeto de estudo, sem vínculo com as marcas citadas.',
        en: 'Study project, not affiliated with the brands shown. In Portuguese.',
      },
    },
    code: [
      { label: { pt: 'Código', en: 'Code' }, href: 'https://github.com/thiagocb2504/perfumaria-3d' },
    ],
    caseStudy: {
      problem: {
        pt: 'Mostrar perfumes em 3D sem deixar o site pesado, e construir uma loja que se comporta como uma de verdade, do estoque ao pagamento.',
        en: 'Showing perfumes in 3D without making the site heavy, and building a store that behaves like a real one, from stock to payment.',
      },
      decisions: [
        {
          title: { pt: 'Frascos feitos por código', en: 'Bottles made with code' },
          text: {
            pt: 'Um script Python por frasco monta vidro, tampa e acabamento no Blender, e outro exporta o modelo já otimizado.',
            en: 'One Python script per bottle builds glass, cap and finish in Blender, and another exports the model already optimized.',
          },
        },
        {
          title: { pt: '3D só quando precisa', en: '3D only when needed' },
          text: {
            pt: 'A vitrine é uma sequência de quadros prontos que segue a rolagem. O Three.js fica num pacote separado, só para a borrifada.',
            en: 'The showcase is a sequence of pre-rendered frames that follows the scroll. Three.js stays in a separate package, just for the spray.',
          },
        },
        {
          title: { pt: 'O navegador nunca define o preço', en: 'The browser never sets the price' },
          text: {
            pt: 'Ele manda só o tamanho e a quantidade; preço, cupom, frete e total são calculados no servidor.',
            en: 'It only sends size and quantity; price, coupon, shipping and total are calculated on the server.',
          },
        },
        {
          title: { pt: 'A última unidade é vendida uma vez só', en: 'The last unit is sold only once' },
          text: {
            pt: 'Pedido e baixa no estoque são uma única transação. Um teste dispara 6 compras da mesma unidade ao mesmo tempo.',
            en: 'The order and the stock update are a single transaction. A test fires 6 purchases of the same unit at the same time.',
          },
        },
      ],
      result: {
        pt: 'Um site no ar com 11 casas e 110 perfumes, e uma loja com carrinho, cupom, frete, pagamento de teste pelo Stripe e painel de gestão.',
        en: 'A live site with 11 houses and 110 perfumes, and a store with cart, coupons, shipping, test payments through Stripe and a management panel.',
      },
    },
  },
  {
    slug: 'sistema-de-pagamentos',
    title: { pt: 'Sistema de Pagamentos', en: 'Payment System' },
    category: { pt: 'API e simulador', en: 'API and simulator' },
    year: 2026,
    summary: {
      pt: 'Quatro padrões de projeto resolvendo um fluxo de pagamento, com um simulador que mostra cada etapa.',
      en: 'Four design patterns solving one payment flow, with a simulator that shows every step.',
    },
    stack: ['Java 21', 'Spring Boot', 'Maven', 'Angular 22', 'TypeScript', 'CSS', 'Vitest'],
    featured: true,
    images: [
      picture('pagamentos-simulador', {
        pt: 'Simulador com um pagamento via PayPal aprovado: as seis etapas acesas, o comprovante impresso e a mensagem de cada classe',
        en: 'Simulator with an approved PayPal payment: all six steps lit up, the printed receipt and the message from each class',
      }),
      picture('pagamentos-recusado', {
        pt: 'Simulador no tema claro com um pagamento recusado por falta de saldo: a cédula rasgada na etapa que interrompeu o fluxo',
        en: 'Simulator in the light theme with a payment declined for insufficient balance: the banknote torn at the step that stopped the flow',
      }),
      picture('pagamentos-capa', {
        pt: 'Capa da apresentação, com o título Sistema de Pagamentos ao lado de uma rosácea de linhas finas, como as das cédulas',
        en: 'Presentation cover, with the title Sistema de Pagamentos next to a fine-line rosette like the ones on banknotes',
      }),
      picture('pagamentos-strategy', {
        pt: 'Slide do padrão Strategy, com botões para trocar entre PIX, cartão, boleto e PayPal',
        en: 'Strategy pattern slide, with buttons to switch between PIX, card, bank slip and PayPal',
      }),
      picture('pagamentos-codigo', {
        pt: 'Slide que liga cada passo do pagamento às linhas do código Java que o executam',
        en: 'Slide linking each payment step to the lines of Java code that run it',
      }),
    ],
    live: { label: { pt: 'Abrir o simulador', en: 'Open the simulator' }, href: 'https://thiagocb2504.github.io/sistema-pagamentos-design-patterns/' },
    code: [
      { label: { pt: 'Código', en: 'Code' }, href: 'https://github.com/thiagocb2504/sistema-pagamentos-design-patterns' },
    ],
    caseStudy: {
      problem: {
        pt: 'Entender, na prática, quando cada padrão de projeto resolve um problema de verdade, num fluxo em que sempre surgem novos meios de pagamento e novas regras de validação.',
        en: 'Understanding, in practice, when each design pattern solves a real problem, in a flow where new payment methods and new validation rules keep showing up.',
      },
      decisions: [
        {
          title: 'Strategy',
          text: {
            pt: 'Cada meio de pagamento é uma classe; um meio novo vira uma classe nova, sem mexer no que já existe (Open/Closed).',
            en: 'Each payment method is a class; a new method becomes a new class without touching existing code (Open/Closed).',
          },
        },
        {
          title: 'Factory',
          text: {
            pt: 'Quem chama pede “PIX” e recebe a estratégia certa, dependendo só da interface.',
            en: 'The caller asks for “PIX” and gets the right strategy, depending only on the interface.',
          },
        },
        {
          title: 'Chain of Responsibility',
          text: {
            pt: 'Valor, cliente e saldo são validados em sequência; cada elo cuida de uma regra e pode interromper o fluxo.',
            en: 'Amount, customer and balance are validated in sequence; each link handles one rule and can stop the flow.',
          },
        },
        {
          title: 'Adapter',
          text: {
            pt: 'O gateway do PayPal tem outra interface, e o adaptador traduz a chamada sem espalhar esse detalhe pelo sistema.',
            en: 'The PayPal gateway has a different interface, and the adapter translates the call without spreading that detail across the system.',
          },
        },
      ],
      result: {
        pt: 'O mesmo núcleo roda de três formas: no console, numa API REST em Spring Boot e numa interface em Angular, com uma demonstração interativa de cada padrão e um simulador que está no ar.',
        en: 'The same core runs three ways: in the console, as a Spring Boot REST API and in an Angular interface, with an interactive demo of each pattern and a live simulator.',
      },
    },
  },
  {
    slug: 'cadastro-de-usuario',
    title: { pt: 'Cadastro de Usuário', en: 'User Registration API' },
    category: { pt: 'API REST', en: 'REST API' },
    year: 2025,
    summary: {
      pt: 'Meu primeiro projeto Spring Boot de ponta a ponta: um CRUD em camadas, documentado e testado.',
      en: 'My first end-to-end Spring Boot project: a layered CRUD, documented and tested.',
    },
    stack: ['Java', 'Spring Boot', 'JPA', 'H2', 'Lombok', 'Maven'],
    featured: false,
    images: [
      picture('cadastro-3d', { pt: 'Render 3D: um usuário entre chaves de código', en: '3D render: a user between curly braces' }),
    ],
    live: { label: { pt: 'Testar a API', en: 'Try the API' }, href: 'https://cadastro-usuario-myh6.onrender.com/', note: {
      pt: 'Pode levar até 1 minuto para acordar.',
      en: 'It may take up to 1 minute to wake up.',
    } },
    code: [
      { label: { pt: 'Código', en: 'Code' }, href: 'https://github.com/thiagocb2504/cadastro-usuario' },
    ],
    caseStudy: {
      problem: {
        pt: 'Meu primeiro projeto Spring Boot de ponta a ponta: entender como uma API REST se organiza, da requisição HTTP até o banco.',
        en: 'My first end-to-end Spring Boot project: understanding how a REST API is organized, from the HTTP request to the database.',
      },
      decisions: [
        {
          title: { pt: 'Camadas controller, service e repository', en: 'Controller, service and repository layers' },
          text: {
            pt: 'Cada uma muda por um motivo: HTTP no controller, regra no service, acesso a dados no repository.',
            en: 'Each one changes for a single reason: HTTP in the controller, rules in the service, data access in the repository.',
          },
        },
        {
          title: { pt: 'Banco H2 em memória', en: 'In-memory H2 database' },
          text: {
            pt: 'A API roda com um comando, sem instalar nem configurar banco.',
            en: 'The API runs with one command, without installing or configuring a database.',
          },
        },
        {
          title: { pt: 'E-mail único no banco', en: 'Unique email in the database' },
          text: {
            pt: 'A busca e a exclusão usam o e-mail, então a unicidade fica garantida pela própria tabela.',
            en: 'Search and deletion use the email, so the table itself guarantees uniqueness.',
          },
        },
        {
          title: 'Lombok',
          text: {
            pt: 'Tira getters, setters e construtores repetidos e deixa as classes focadas no que importa.',
            en: 'It removes repetitive getters, setters and constructors and keeps the classes focused on what matters.',
          },
        },
      ],
      result: {
        pt: 'Um CRUD completo com quatro endpoints, publicado no Render com documentação Swagger para testar no navegador, erros 404 e 409 claros e testes de integração cobrindo o ciclo inteiro.',
        en: 'A complete CRUD with four endpoints, deployed on Render with Swagger docs to try it in the browser, clear 404 and 409 errors and integration tests covering the whole cycle.',
      },
    },
  },
  {
    slug: 'cifra-de-cesar',
    title: { pt: 'Cifra de César', en: 'Caesar Cipher' },
    category: { pt: 'Projeto acadêmico', en: 'Academic project' },
    year: 2026,
    summary: {
      pt: 'Cifra, decifra e descobre a chave de qualquer mensagem, comparando a frequência das letras com o português.',
      en: 'Encrypts, decrypts and finds the key of any message, comparing letter frequencies with Portuguese.',
    },
    stack: ['Java', 'Swing'],
    featured: false,
    images: [
      picture('cifra-3d', {
        pt: 'Render 3D: disco de cifra com dois anéis de letras',
        en: '3D render: a cipher disk with two rings of letters',
      }),
      picture('cifra-cifrar', {
        pt: 'Modo cifrar e decifrar, com o mapa das letras para a chave 3 e o texto cifrado ao lado',
        en: 'Encrypt and decrypt mode, with the letter map for key 3 and the encrypted text beside it',
      }),
      picture('cifra-descobrir', {
        pt: 'Modo descobrir chave: as 25 tentativas ordenadas, com a chave 11 marcada como mais provável',
        en: 'Find the key mode: the 25 attempts ranked, with key 11 marked as the most likely',
      }),
    ],
    code: [
      { label: { pt: 'Código', en: 'Code' }, href: 'https://github.com/thiagocb2504/projeto-cifra-cesar' },
    ],
    caseStudy: {
      problem: {
        pt: 'A atividade entregava um programa Java que cifrava mensagens sem revelar a chave. Era preciso descobrir a chave e decodificar o texto.',
        en: 'The assignment provided a Java program that encrypted messages without revealing the key. The task was to find the key and decode the text.',
      },
      decisions: [
        {
          title: { pt: 'Entender o algoritmo antes de mexer', en: 'Understand the algorithm before touching anything' },
          text: {
            pt: 'A Cifra de César só desloca as letras por uma quantidade fixa, e é essa lógica que leva à chave.',
            en: 'The Caesar cipher only shifts letters by a fixed amount, and that logic is what leads to the key.',
          },
        },
        {
          title: { pt: 'Automatizar a quebra', en: 'Automate the cracking' },
          text: {
            pt: 'Como só existem 25 chaves, o programa testa todas e ordena pela que mais parece português, comparando a frequência das letras (qui-quadrado) e contando palavras comuns.',
            en: 'Since there are only 25 keys, the program tries them all and ranks them by how much they look like Portuguese, comparing letter frequencies (chi-squared) and counting common words.',
          },
        },
        {
          title: { pt: 'Lógica separada da tela', en: 'Logic separate from the UI' },
          text: {
            pt: 'A cifra e a quebra ficam numa classe sem nada de interface; a janela só chama essa classe.',
            en: 'The cipher and the cracking live in a class with no UI code; the window only calls that class.',
          },
        },
        {
          title: { pt: 'Ir além do pedido', en: 'Go beyond the assignment' },
          text: {
            pt: 'Uma interface em Swing com tema escuro, componentes desenhados à mão e um mapa que mostra como cada letra vira outra.',
            en: 'A Swing interface with a dark theme, hand-drawn components and a map showing how each letter turns into another.',
          },
        },
      ],
      result: {
        pt: 'A atividade virou uma ferramenta com dois modos: cifrar e decifrar ao vivo, enquanto se digita, e descobrir a chave de qualquer mensagem cifrada.',
        en: 'The assignment became a tool with two modes: encrypt and decrypt live, as you type, and find the key of any encrypted message.',
      },
    },
  },
  {
    slug: 'banco-malvezzi',
    title: { pt: 'Banco Malvezzi', en: 'Malvezzi Bank' },
    category: { pt: 'Projeto em equipe', en: 'Team project' },
    year: null,
    summary: {
      pt: 'Simulador bancário de terminal, em C, feito em equipe na Universidade Católica de Brasília.',
      en: 'A terminal banking simulator in C, built as a team at the Catholic University of Brasília.',
    },
    stack: ['C11', 'GCC', 'GNU Make', 'Git'],
    featured: false,
    images: [
      picture('banco-3d', { pt: 'Render 3D: um cofre de banco', en: '3D render: a bank safe' }),
    ],
    code: [
      { label: { pt: 'Código', en: 'Code' }, href: 'https://github.com/ObarbosaDev/Banco-emC-Malvezzi' },
    ],
    caseStudy: {
      problem: {
        pt: 'Em equipe, na faculdade: um simulador bancário em C que cobrisse o ciclo inteiro de uma conta e não perdesse os dados ao fechar.',
        en: 'As a team, at university: a banking simulator in C covering an account’s entire life cycle without losing data when closed.',
      },
      decisions: [
        {
          title: { pt: 'Dinheiro em centavos inteiros', en: 'Money as whole cents' },
          text: {
            pt: 'Números de ponto flutuante erram no arredondamento; inteiro não.',
            en: 'Floating-point numbers make rounding errors; integers don’t.',
          },
        },
        {
          title: { pt: 'Módulos separados', en: 'Separate modules' },
          text: {
            pt: 'Interface, regras de negócio e persistência em módulos diferentes, cada um com uma responsabilidade.',
            en: 'Interface, business rules and persistence in different modules, each with one responsibility.',
          },
        },
        {
          title: { pt: 'Arquivos CSV', en: 'CSV files' },
          text: {
            pt: 'Persistência simples, sem banco, que dá para abrir e conferir.',
            en: 'Simple persistence, without a database, that you can open and check.',
          },
        },
        {
          title: { pt: 'Validações no núcleo', en: 'Validation at the core' },
          text: {
            pt: 'CPF e conta únicos, datas válidas e saldo nunca negativo.',
            en: 'Unique tax ID (CPF) and account, valid dates and a balance that never goes negative.',
          },
        },
      ],
      result: {
        pt: 'Abertura, depósito, saque, transferência, pagamento e encerramento funcionando, com build pelo Make e versionamento em equipe com Git.',
        en: 'Opening, deposits, withdrawals, transfers, payments and closing all working, built with Make and versioned as a team with Git.',
      },
    },
  },
]);
