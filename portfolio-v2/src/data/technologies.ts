import { both } from '@/i18n/locale';

export type UsageId =
  | 'cds'
  | 'vinivinhos'
  | 'doces'
  | 'pagamentos'
  | 'cadastro'
  | 'cifra'
  | 'banco'
  | 'ponto'
  | 'perfumaria'
  | 'portfolio';

/** Onde uma tecnologia foi usada: um projeto ou um trabalho. */
export interface Usage {
  id: UsageId;
  name: string;
  kind: string;
}

export interface Technology {
  id: string;
  name: string;
  description: string;
  /** Vazio quando ainda não há projeto com ela. */
  usedIn: UsageId[];
}

export interface TechnologyGroup {
  label: string;
  items: Technology[];
}

export const usages = both<Usage[]>([
  { id: 'cds', name: 'CDS Solutions', kind: { pt: 'Estágio', en: 'Internship' } },
  { id: 'portfolio', name: { pt: 'Este portfólio', en: 'This portfolio' }, kind: { pt: 'Site', en: 'Website' } },
  { id: 'ponto', name: { pt: 'Ponto Eletrônico', en: 'Time Clock System' }, kind: { pt: 'Sistema web', en: 'Web system' } },
  { id: 'perfumaria', name: { pt: 'Perfumaria 3D', en: '3D Perfumery' }, kind: { pt: 'Site e loja', en: 'Website and store' } },
  { id: 'doces', name: 'Doces da Manu', kind: { pt: 'Site', en: 'Website' } },
  { id: 'vinivinhos', name: 'Vini Vinhos', kind: { pt: 'Site e painel', en: 'Website and admin' } },
  { id: 'pagamentos', name: { pt: 'Sistema de Pagamentos', en: 'Payment System' }, kind: { pt: 'API e web', en: 'API and web' } },
  { id: 'cadastro', name: { pt: 'Cadastro de Usuário', en: 'User Registration API' }, kind: { pt: 'API REST', en: 'REST API' } },
  { id: 'cifra', name: { pt: 'Cifra de César', en: 'Caesar Cipher' }, kind: 'Java desktop' },
  { id: 'banco', name: { pt: 'Banco Malvezzi', en: 'Malvezzi Bank' }, kind: { pt: 'Terminal, em C', en: 'Terminal, in C' } },
]);

export const technologyGroups = both<TechnologyGroup[]>([
  {
    label: 'Frontend',
    items: [
      {
        id: 'react',
        name: 'React',
        description: {
          pt: 'Telas dos sistemas ERP e CRM no estágio e a interface dos meus projetos mais recentes.',
          en: 'Screens of the ERP and CRM systems at my internship, and the interface of my most recent projects.',
        },
        usedIn: ['cds', 'portfolio', 'ponto', 'perfumaria', 'doces'],
      },
      {
        id: 'typescript',
        name: 'TypeScript',
        description: {
          pt: 'Anda junto com o React e o Angular: os dados têm tipo definido antes de chegar à tela.',
          en: 'Goes hand in hand with React and Angular: data has a defined type before it reaches the screen.',
        },
        usedIn: ['cds', 'portfolio', 'ponto', 'perfumaria', 'doces', 'pagamentos'],
      },
      {
        id: 'angular',
        name: 'Angular',
        description: {
          pt: 'A apresentação interativa e o simulador do Sistema de Pagamentos.',
          en: 'The interactive presentation and the simulator of the Payment System.',
        },
        usedIn: ['pagamentos'],
      },
      {
        id: 'nextjs',
        name: 'Next.js',
        description: {
          pt: 'As duas versões do Doces da Manu, exportadas como arquivos prontos, sem servidor.',
          en: 'Both versions of Doces da Manu, exported as ready-made files, with no server.',
        },
        usedIn: ['doces'],
      },
      {
        id: 'threejs',
        name: 'Three.js',
        description: {
          pt: 'Com React Three Fiber: a barraca do Doces da Manu e a borrifada da Perfumaria 3D.',
          en: 'With React Three Fiber: the Doces da Manu stall and the 3D Perfumery spray.',
        },
        usedIn: ['perfumaria', 'doces'],
      },
      {
        id: 'javascript',
        name: 'JavaScript',
        description: {
          pt: 'O catálogo da Vini Vinhos e o painel em que o dono da loja edita os vinhos, sem framework.',
          en: 'The Vini Vinhos catalog and the panel where the store owner edits the wines, with no framework.',
        },
        usedIn: ['vinivinhos', 'perfumaria'],
      },
      {
        id: 'html',
        name: 'HTML',
        description: {
          pt: 'Estrutura semântica, para a página fazer sentido no teclado e no leitor de tela.',
          en: 'Semantic structure, so the page makes sense on a keyboard and in a screen reader.',
        },
        usedIn: ['portfolio', 'vinivinhos'],
      },
      {
        id: 'css',
        name: 'CSS',
        description: {
          pt: 'Grid, tipografia e movimento, do celular ao monitor grande.',
          en: 'Grid, typography and motion, from phones to large monitors.',
        },
        usedIn: ['portfolio', 'vinivinhos'],
      },
    ],
  },
  {
    label: 'Backend',
    items: [
      {
        id: 'python',
        name: 'Python',
        description: {
          pt: 'No dia a dia do estágio, inclusive no projeto de visão computacional, e nos scripts do Blender da Perfumaria 3D e do Doces da Manu.',
          en: 'Day to day at my internship, including the computer vision project, and in the Blender scripts of the 3D Perfumery and Doces da Manu.',
        },
        usedIn: ['cds', 'perfumaria', 'doces'],
      },
      {
        id: 'java',
        name: 'Java',
        description: {
          pt: 'Orientação a objetos e padrões de projeto, do console à API.',
          en: 'Object orientation and design patterns, from the console to the API.',
        },
        usedIn: ['ponto', 'pagamentos', 'cadastro', 'cifra'],
      },
      {
        id: 'spring-boot',
        name: 'Spring Boot',
        description: {
          pt: 'APIs REST em camadas, com documentação Swagger e testes de integração.',
          en: 'Layered REST APIs, with Swagger docs and integration tests.',
        },
        usedIn: ['ponto', 'pagamentos', 'cadastro'],
      },
      {
        id: 'c',
        name: 'C',
        description: {
          pt: 'O simulador bancário de terminal feito em equipe na faculdade.',
          en: 'The terminal bank simulator built with a team at university.',
        },
        usedIn: ['banco'],
      },
    ],
  },
  {
    label: 'Database',
    items: [
      {
        id: 'postgresql',
        name: 'PostgreSQL',
        description: {
          pt: 'Criação e manutenção de bancos no estágio, e o registro de jornada do Ponto Eletrônico.',
          en: 'Creating and maintaining databases at my internship, and the time records of the Time Clock System.',
        },
        usedIn: ['cds', 'ponto'],
      },
      {
        id: 'sql',
        name: 'SQL',
        description: {
          pt: 'Consultas no estágio e a persistência da API de cadastro.',
          en: 'Queries at my internship and the persistence of the registration API.',
        },
        usedIn: ['cds', 'ponto', 'perfumaria', 'cadastro'],
      },
      {
        id: 'mysql',
        name: 'MySQL',
        description: { pt: 'Em estudo. Ainda não tem projeto com ele aqui.', en: 'Studying it. No project with it here yet.' },
        usedIn: [],
      },
      {
        id: 'mongodb',
        name: 'MongoDB',
        description: { pt: 'Ainda não tem projeto com ele aqui.', en: 'No project with it here yet.' },
        usedIn: [],
      },
    ],
  },
  {
    label: 'Tools',
    items: [
      {
        id: 'git',
        name: 'Git',
        description: {
          pt: 'Histórico de todos os projetos, inclusive os feitos sozinho.',
          en: 'History of every project, including the ones I built alone.',
        },
        usedIn: ['portfolio', 'ponto', 'perfumaria', 'doces', 'vinivinhos', 'pagamentos', 'cadastro', 'cifra', 'banco'],
      },
      {
        id: 'github',
        name: 'GitHub',
        description: {
          pt: 'Código dos projetos. No Doces da Manu, o Actions roda os testes e só publica se todos passarem.',
          en: 'Project code. On Doces da Manu, Actions runs the tests and only publishes if they all pass.',
        },
        usedIn: ['portfolio', 'ponto', 'perfumaria', 'doces', 'vinivinhos', 'pagamentos', 'cadastro', 'cifra', 'banco'],
      },
      {
        id: 'docker',
        name: 'Docker',
        description: {
          pt: 'Ambientes de desenvolvimento no estágio e a implantação do Ponto Eletrônico.',
          en: 'Development environments at my internship and the deployment of the Time Clock System.',
        },
        usedIn: ['cds', 'ponto'],
      },
      {
        id: 'ci-cd',
        name: 'CI/CD',
        description: {
          pt: 'Com GitHub Actions, cada push gera e publica o projeto. No Ponto Eletrônico, na Perfumaria 3D e no Doces da Manu, só depois de passar nos testes.',
          en: 'With GitHub Actions, every push builds and publishes the project. On the Time Clock System, 3D Perfumery and Doces da Manu, only after the tests pass.',
        },
        usedIn: ['portfolio', 'ponto', 'perfumaria', 'doces', 'pagamentos'],
      },
    ],
  },
]);
