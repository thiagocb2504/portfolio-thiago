import { both } from '@/i18n/locale';

export interface AboutRow {
  term: string;
  title: string;
  detail: string;
  /** Mostra a trilha de semestres abaixo desta linha. */
  track?: true;
}

export interface About {
  statement: string;
  paragraphs: string[];
  rows: AboutRow[];
  /** Semestre atual da graduação. `null` esconde a trilha. */
  semester: number | null;
}

/** Textos da seção Sobre, todos a partir do currículo e do site atual. */
export const about = both<About>({
  statement: {
    pt: 'Gosto de código organizado em camadas, de entender por que um padrão existe antes de usá-lo e de terminar o que começo.',
    en: 'I like code organized in layers, understanding why a pattern exists before using it, and finishing what I start.',
  },
  paragraphs: [
    {
      pt: 'Construo os dois lados de uma aplicação, da API à tela. Hoje sou estagiário de desenvolvimento na CDS Solutions, onde integro APIs aos sistemas ERP e CRM, melhoro o front‑end e faço testes de segurança.',
      en: 'I build both sides of an application, from the API to the screen. I’m currently a software development intern at CDS Solutions, where I integrate APIs into the ERP and CRM systems, improve the front end and run security tests.',
    },
    {
      pt: 'Também trabalho num projeto de visão computacional da empresa, que estima a pose do corpo com IA.',
      en: 'I also work on one of the company’s computer vision projects, which estimates body pose with AI.',
    },
  ],
  rows: [
    {
      term: { pt: 'Interesses', en: 'Interests' },
      title: { pt: 'APIs, segurança e visão computacional', en: 'APIs, security and computer vision' },
      detail: {
        pt: 'Integrações entre sistemas, falhas encontradas antes de virarem problema e IA que entende imagem.',
        en: 'Integrations between systems, flaws found before they become problems, and AI that understands images.',
      },
    },
    {
      term: { pt: 'Direção', en: 'Direction' },
      title: { pt: 'Desenvolvimento fullstack', en: 'Full-stack development' },
      detail: {
        pt: 'Python, TypeScript e React no dia a dia. Java e Spring Boot nos estudos e nos projetos próprios.',
        en: 'Python, TypeScript and React day to day. Java and Spring Boot in my studies and my own projects.',
      },
    },
    {
      term: { pt: 'Formação', en: 'Education' },
      title: { pt: 'Análise e Desenvolvimento de Sistemas', en: 'Systems Analysis and Development' },
      detail: {
        pt: 'Universidade Católica de Brasília, a distância, em andamento. Mais 216 horas de cursos concluídos.',
        en: 'Catholic University of Brasília, online, in progress. Plus 216 hours of completed courses.',
      },
      track: true,
    },
    {
      term: { pt: 'Idioma', en: 'Language' },
      title: { pt: 'Inglês básico', en: 'Basic English' },
      detail: { pt: 'Leitura e escrita.', en: 'Reading and writing.' },
    },
  ],
  semester: 4,
});
