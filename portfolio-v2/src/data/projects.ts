import { both, type Source } from '@/i18n/locale';

export interface Picture {
  src: string;
  srcSet: string;
  alt: string;
  width: number;
  height: number;
  /** Só nos renders 3D: folhas de quadros que o Object3D anima. */
  frames?: { turn: string; action: string; mini: string };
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

/** Imagem gerada por tools/projetos.py: captura em duas larguras ou render 3D em uma. */
function picture(name: string, alt: Source<string>): Source<Picture> {
  const at = (width: number) => files[`../assets/projetos/${name}-${width}.webp`] ?? '';
  if (name.endsWith('-3d')) {
    const sheet = (kind: string) => files[`../assets/projetos/${name}-${kind}.webp`] ?? '';
    const frames = { turn: sheet('giro'), action: sheet('acao'), mini: sheet('mini') };
    return { src: at(640), srcSet: `${at(640)} 640w`, alt, width: 640, height: 337, frames };
  }
  return { src: at(1200), srcSet: `${at(800)} 800w, ${at(1200)} 1200w`, alt, width: 1200, height: 577 };
}

/** Na ordem em que aparecem no site. */
export const projects = both<Project[]>([
  {
    slug: 'vini-vinhos',
    title: 'Vini Vinhos',
    category: { pt: 'Site e painel', en: 'Website and admin' },
    year: 2026,
    summary: {
      pt: 'O site oficial da loja de vinhos do meu pai, na Asa Norte, em Brasília. Ele mantém o catálogo sozinho, por uma planilha.',
      en: 'The official website of my father’s wine store in Asa Norte, Brasília. He keeps the catalog up to date himself, through a spreadsheet.',
    },
    stack: ['HTML', 'CSS', 'JavaScript', 'Google Apps Script', 'Google Sheets', 'Cloudflare Pages'],
    featured: true,
    images: [
      picture('vinivinhos-inicio', {
        pt: 'Página inicial do site da Vini Vinhos, com uma foto da loja ao fundo',
        en: 'Home page of the Vini Vinhos website, with a photo of the store in the background',
      }),
      picture('vinivinhos-catalogo', {
        pt: 'Catálogo com busca, filtros por tipo e país e cards de garrafas',
        en: 'Catalog with search, filters by type and country, and bottle cards',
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
            pt: 'Ele já sabe usar planilha, e um Apps Script confere a senha antes de cada alteração.',
            en: 'He already knows how to use spreadsheets, and an Apps Script checks the password before every change.',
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
            pt: 'É o canal que a loja já usa para vender, então não precisou de checkout.',
            en: 'It’s the channel the store already sells through, so no checkout was needed.',
          },
        },
        {
          title: { pt: 'Fotos tratadas no navegador', en: 'Photos processed in the browser' },
          text: {
            pt: 'O painel converte para WebP e tira o fundo, e o catálogo fica padronizado sem editor de imagem.',
            en: 'The panel converts them to WebP and removes the background, so the catalog stays consistent without an image editor.',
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
    slug: 'doces-da-manu',
    title: 'Doces da Manu',
    category: { pt: 'Site de divulgação', en: 'Promotional website' },
    year: 2026,
    summary: {
      pt: 'Site de uma confeitaria de Brasília: mostra os doces, divulga as encomendas para festas e leva direto ao WhatsApp.',
      en: 'Website for a bakery in Brasília: it shows the sweets, promotes party orders and takes customers straight to WhatsApp.',
    },
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Motion', 'WebGL', 'Vitest', 'Playwright'],
    featured: true,
    images: [
      picture('doces-inicio', {
        pt: 'Abertura do site Manu Doces Gourmet, com o título Doces que aquecem o coração e a foto da barraca',
        en: 'Opening of the Manu Doces Gourmet website, with a headline about sweets that warm the heart and a photo of the stall',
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
    live: { label: { pt: 'Abrir o site', en: 'Visit the site' }, href: 'https://thiagocb2504.github.io/doces-da-manu/' },
    code: [
      { label: { pt: 'Código', en: 'Code' }, href: 'https://github.com/thiagocb2504/doces-da-manu' },
    ],
    caseStudy: {
      problem: {
        pt: 'A Manu vende doces gourmet em barracas de festa junina e num quiosque em Brasília. Faltava um lugar para mostrar os doces, divulgar as encomendas para festas e levar o cliente direto para o WhatsApp.',
        en: 'Manu sells gourmet sweets at festa junina stalls and at a kiosk in Brasília. There was no place to show the sweets, promote party orders and take customers straight to WhatsApp.',
      },
      decisions: [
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
        pt: 'Um site no ar com a cara da confeitaria: doces em 3D, títulos de chocolate, abelhas que reagem ao mouse e um clima de festa junina, sem perder desempenho nem acessibilidade.',
        en: 'A live site that matches the bakery’s personality: 3D sweets, chocolate headings, bees that react to the mouse and a festa junina mood, without giving up performance or accessibility.',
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
    stack: ['Java 21', 'Spring Boot', 'Maven', 'React', 'TypeScript', 'Vite', 'Tailwind CSS'],
    featured: true,
    images: [
      picture('pagamentos-simulador', {
        pt: 'Simulador mostrando um pagamento via PayPal aprovado e cada etapa por onde ele passou',
        en: 'Simulator showing an approved PayPal payment and every step it went through',
      }),
      picture('pagamentos-capa', {
        pt: 'Capa da apresentação em slides sobre os quatro padrões de projeto',
        en: 'Cover of the slide presentation about the four design patterns',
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
        pt: 'O mesmo núcleo roda de três formas: no console, numa API REST em Spring Boot e numa interface em React com slides e um simulador que está no ar.',
        en: 'The same core runs three ways: in the console, as a Spring Boot REST API and in a React interface with slides and a live simulator.',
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
    slug: 'calculadora-mac',
    title: { pt: 'Calculadora MAC', en: 'Mac-Style Calculator' },
    category: 'Java desktop',
    year: 2026,
    summary: {
      pt: 'Uma calculadora com a cara da do macOS, em que o visor só observa a memória.',
      en: 'A calculator with the look of the macOS one, where the display only observes the memory.',
    },
    stack: ['Java', 'Swing', 'Observer'],
    featured: false,
    images: [
      picture('calculadora-3d', { pt: 'Render 3D: uma calculadora mostrando 120,5', en: '3D render: a calculator showing 120.5' }),
    ],
    code: [
      { label: { pt: 'Código', en: 'Code' }, href: 'https://github.com/thiagocb2504/calculadoraMAC' },
    ],
    caseStudy: {
      problem: {
        pt: 'Fazer o visor da calculadora mostrar sempre o valor certo, sem que cada botão precise saber como a tela funciona.',
        en: 'Making the calculator display always show the right value, without each button needing to know how the screen works.',
      },
      decisions: [
        {
          title: { pt: 'Padrão Observer', en: 'Observer pattern' },
          text: {
            pt: 'O visor observa a memória da calculadora; os botões só mudam a memória, e o visor é avisado e se atualiza sozinho.',
            en: 'The display observes the calculator’s memory; the buttons only change the memory, and the display is notified and updates itself.',
          },
        },
        {
          title: { pt: 'Lógica separada da interface', en: 'Logic separate from the interface' },
          text: {
            pt: 'As regras das operações não dependem do Swing, o que deixa o código mais fácil de testar e de mudar.',
            en: 'The operation rules don’t depend on Swing, which makes the code easier to test and change.',
          },
        },
      ],
      result: {
        pt: 'Uma calculadora com operações básicas, decimais, AC e troca de sinal, com a cara da do macOS e barra de título própria.',
        en: 'A calculator with basic operations, decimals, AC and sign change, with the look of the macOS one and its own title bar.',
      },
    },
  },
  {
    slug: 'campo-minado',
    title: { pt: 'Campo Minado', en: 'Minesweeper' },
    category: 'Java desktop',
    year: 2025,
    summary: {
      pt: 'O mesmo jogo no terminal e em janela, sem reescrever as regras.',
      en: 'The same game in the terminal and in a window, without rewriting the rules.',
    },
    stack: ['Java', 'Swing', { pt: 'POO', en: 'OOP' }],
    featured: false,
    images: [
      picture('campo-minado-3d', {
        pt: 'Render 3D: tabuleiro de campo minado com uma mina aberta',
        en: '3D render: a minesweeper board with one mine uncovered',
      }),
    ],
    code: [
      { label: { pt: 'Código da versão gráfica', en: 'Code of the graphical version' }, href: 'https://github.com/thiagocb2504/campo-minado-swing' },
      { label: { pt: 'Código da versão de terminal', en: 'Code of the terminal version' }, href: 'https://github.com/thiagocb2504/campo-minado-console' },
    ],
    caseStudy: {
      problem: {
        pt: 'Levar um jogo que funcionava no terminal para uma interface gráfica sem reescrever as regras do jogo.',
        en: 'Taking a game that worked in the terminal to a graphical interface without rewriting the game rules.',
      },
      decisions: [
        {
          title: { pt: 'Modelo independente da interface', en: 'Interface-independent model' },
          text: {
            pt: 'Tabuleiro e campos não sabem se estão no console ou na tela, então o mesmo modelo serviu às duas versões.',
            en: 'The board and cells don’t know whether they’re in the console or on screen, so the same model served both versions.',
          },
        },
        {
          title: { pt: 'Eventos com Observer', en: 'Events with Observer' },
          text: {
            pt: 'Abrir, marcar e explodir campos geram eventos que a interface escuta e desenha.',
            en: 'Opening, flagging and exploding cells fire events that the interface listens to and draws.',
          },
        },
      ],
      result: {
        pt: 'As duas versões rodam sobre o mesmo modelo orientado a objetos, e a gráfica tem tabuleiro de 16 por 30 campos com 50 minas.',
        en: 'Both versions run on the same object-oriented model, and the graphical one has a 16 by 30 board with 50 mines.',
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
