import { both } from '@/i18n/locale';

export interface Experience {
  role: string;
  company: string;
  mode: string | null;
  /** AAAA-MM */
  start: string;
  /** AAAA-MM. `null` é o trabalho atual. */
  end: string | null;
  summary: string;
  highlights: string[];
}

/** Do mais recente para o mais antigo, como no currículo. */
export const experience = both<Experience[]>([
  {
    role: { pt: 'Estagiário de Desenvolvimento de Software', en: 'Software Development Intern' },
    company: 'CDS Solutions',
    mode: { pt: 'Presencial', en: 'On-site' },
    start: '2026-10',
    end: null,
    summary: {
      pt: 'Integro APIs, melhoro o front‑end dos sistemas ERP e CRM e testo a segurança deles, com IA no dia a dia.',
      en: 'I integrate APIs, improve the front end of the ERP and CRM systems and test their security, with AI in my daily work.',
    },
    highlights: [
      {
        pt: 'Integração de APIs e de serviços de terceiros aos sistemas da empresa',
        en: 'Integration of APIs and third-party services into the company’s systems',
      },
      { pt: 'Melhorias de front‑end com React e TypeScript', en: 'Front-end improvements with React and TypeScript' },
      {
        pt: 'Testes de segurança para encontrar, apontar e corrigir vulnerabilidades',
        en: 'Security testing to find, report and fix vulnerabilities',
      },
      { pt: 'Criação e manutenção de bancos PostgreSQL', en: 'Creating and maintaining PostgreSQL databases' },
      { pt: 'Automações com workflows e webhooks', en: 'Automations with workflows and webhooks' },
    ],
  },
  {
    role: { pt: 'Estagiário de Pesquisa e Desenvolvimento', en: 'Research and Development Intern' },
    company: 'FI Group by EPSA',
    mode: { pt: 'Híbrido', en: 'Hybrid' },
    start: '2026-09',
    end: '2026-10',
    summary: {
      pt: 'Apoio à avaliação técnica de projetos de tecnologia que buscam incentivo fiscal à inovação.',
      en: 'Supported the technical assessment of technology projects applying for innovation tax incentives.',
    },
    highlights: [
      { pt: 'Análise de documentação e relatórios técnicos', en: 'Reviewing documentation and writing technical reports' },
      {
        pt: 'Verificação de conformidade com a Lei do Bem e a Lei de TICs',
        en: 'Checking compliance with Brazil’s innovation incentive laws (Lei do Bem and Lei de TICs)',
      },
      { pt: 'Conversa direta com clientes para esclarecer dúvidas', en: 'Talking directly with clients to answer their questions' },
    ],
  },
  {
    role: { pt: 'Assistente Administrativo', en: 'Administrative Assistant' },
    company: { pt: 'INSS, Superintendência', en: 'INSS (Brazil’s Social Security Institute), Regional Office' },
    mode: null,
    start: '2024-04',
    end: '2026-09',
    summary: {
      pt: 'Foi onde aprendi a lidar com prazos, burocracia e muita informação ao mesmo tempo.',
      en: 'It’s where I learned to handle deadlines, bureaucracy and a lot of information at once.',
    },
    highlights: [{ pt: 'Gestão de processos no SEI', en: 'Managing processes in SEI, the government’s document system' }, {
      pt: 'Lançamento de dados em sistemas do governo',
      en: 'Entering data into government systems',
    }, { pt: 'Relatórios, ofícios e planilhas em Excel', en: 'Reports, official letters and Excel spreadsheets' }],
  },
]);
