import { both } from '@/i18n/locale';

export interface InterfaceText {
  title: string;
  skip: string;
  newTab: string;
  language: string;
  nav: { main: string; menu: string; close: string; home: string; top: string; email: string };
  hero: { portrait: string; contact: string; resume: string; scroll: string; place: string; time: string };
  /** Resumo de uma tela para quem está recrutando. */
  brief: { open: string; label: string; experience: string; projects: string; profile: string };
  about: { portrait: string; track: (semester: number) => string; semester: (n: number) => string; now: string };
  expertise: { title: string; usedIn: string };
  projects: {
    title: string;
    others: string;
    caseStudy: string;
    open: string;
    all: string;
    problem: string;
    decisions: string;
    result: string;
    next: string;
  };
  experience: { title: string; to: string; present: string };
  contact: {
    title: string;
    direct: string;
    copy: { idle: string; copied: string; failed: string };
    name: string;
    email: string;
    subject: string;
    message: string;
    send: string;
    sending: string;
    openMail: string;
    mailHint: string;
    /** Frases com um botão no meio: antes do botão, o botão em cada estado e depois dele. */
    mailOpened: { before: string; after: string };
    failed: { before: string; after: string };
    sent: string;
    copyMessage: { idle: string; copied: string; failed: string };
    errors: { name: string; email: string; emailFormat: string; subject: string; message: string };
  };
  notFound: { title: string; heading: string; back: string };
}

const ordinal = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? 'th'}`;

/** Textos da interface. Os conteúdos ficam nos outros arquivos desta pasta. */
export const interfaceText = both<InterfaceText>({
  title: 'Thiago Brito | Software Developer & Digital Creator',
  skip: { pt: 'Pular para o conteúdo', en: 'Skip to content' },
  newTab: { pt: '(abre em outra aba)', en: '(opens in a new tab)' },
  language: { pt: 'Idioma', en: 'Language' },
  nav: {
    main: { pt: 'Principal', en: 'Main' },
    menu: 'Menu',
    close: { pt: 'Fechar', en: 'Close' },
    home: { pt: 'voltar ao início', en: 'back to the start' },
    top: { pt: 'Voltar ao topo', en: 'Back to top' },
    email: { pt: 'E-mail', en: 'Email' },
  },
  hero: {
    portrait: { pt: 'Retrato de Thiago Brito desenhado em retícula de linhas', en: 'Portrait of Thiago Brito drawn in lines' },
    contact: { pt: 'Falar comigo', en: 'Get in touch' },
    resume: { pt: 'Currículo', en: 'Résumé (PT)' },
    scroll: { pt: 'Role para continuar', en: 'Scroll to continue' },
    place: { pt: 'Local', en: 'Place' },
    time: { pt: 'Hora', en: 'Time' },
  },
  brief: {
    open: { pt: 'Está recrutando? Veja o resumo', en: 'Hiring? See the short version' },
    label: { pt: 'Resumo para recrutadores', en: 'Summary for recruiters' },
    experience: { pt: 'Experiência', en: 'Experience' },
    projects: { pt: 'Três projetos', en: 'Three projects' },
    profile: { pt: 'Perfil e formação', en: 'Profile and education' },
  },
  about: {
    portrait: {
      pt: 'Thiago Brito, de óculos e camiseta branca, fotografado de baixo para cima ao lado de uma construção de concreto',
      en: 'Thiago Brito, wearing glasses and a white T-shirt, photographed from below next to a concrete building',
    },
    track: { pt: (n: number) => `Graduação: ${n}º semestre em andamento`, en: (n: number) => `Degree: ${ordinal(n)} semester in progress` },
    semester: { pt: (n: number) => `${n}º`, en: ordinal },
    now: { pt: 'agora', en: 'now' },
  },
  expertise: {
    title: { pt: 'Cada tecnologia, ligada a onde foi usada.', en: 'Every technology, linked to where I used it.' },
    usedIn: { pt: 'Usada em', en: 'Used in' },
  },
  projects: {
    title: { pt: 'Projetos no ar e as decisões por trás deles.', en: 'Live projects and the decisions behind them.' },
    others: { pt: 'Outros projetos', en: 'Other projects' },
    caseStudy: { pt: 'Estudo de caso', en: 'Case study' },
    open: { pt: 'Ver estudo de caso', en: 'View case study' },
    all: { pt: 'Todos os projetos', en: 'All projects' },
    problem: { pt: 'O problema', en: 'The problem' },
    decisions: { pt: 'As decisões', en: 'The decisions' },
    result: { pt: 'O resultado', en: 'The result' },
    next: { pt: 'Próximo projeto', en: 'Next project' },
  },
  experience: {
    title: { pt: 'Do serviço público ao desenvolvimento de software.', en: 'From public service to software development.' },
    to: { pt: 'até', en: 'to' },
    present: { pt: 'hoje', en: 'present' },
  },
  contact: {
    title: { pt: 'Vamos transformar ideias em soluções digitais.', en: 'Let’s turn ideas into digital solutions.' },
    direct: { pt: 'Ou direto por aqui', en: 'Or reach me directly' },
    copy: {
      idle: { pt: 'Copiar endereço', en: 'Copy address' },
      copied: { pt: 'Endereço copiado', en: 'Address copied' },
      failed: { pt: 'Não deu para copiar', en: 'Could not copy' },
    },
    name: { pt: 'Nome', en: 'Name' },
    email: { pt: 'E-mail', en: 'Email' },
    subject: { pt: 'Assunto', en: 'Subject' },
    message: { pt: 'Mensagem', en: 'Message' },
    send: { pt: 'Enviar mensagem', en: 'Send message' },
    sending: { pt: 'Enviando', en: 'Sending' },
    openMail: { pt: 'Abrir no meu e-mail', en: 'Open in my email app' },
    mailHint: {
      pt: 'A mensagem abre pronta no seu aplicativo de e-mail. Você confere e envia por lá.',
      en: 'The message opens ready in your email app. You check it and send it from there.',
    },
    mailOpened: {
      before: {
        pt: 'Falta enviar pelo seu aplicativo de e-mail. Se ele não abriu, ',
        en: 'Now send it from your email app. If it did not open, ',
      },
      after: { pt: ' e mande para ', en: ' and send it to ' },
    },
    failed: {
      before: { pt: 'A mensagem não foi enviada. Tente de novo ou ', en: 'The message was not sent. Try again or ' },
      after: { pt: ' e mande para ', en: ' and send it to ' },
    },
    sent: { pt: 'Mensagem enviada. Obrigado, respondo pelo seu e-mail.', en: 'Message sent. Thank you, I will reply by email.' },
    copyMessage: {
      idle: { pt: 'copie a mensagem', en: 'copy the message' },
      copied: { pt: 'mensagem copiada', en: 'message copied' },
      failed: { pt: 'não deu para copiar', en: 'could not copy' },
    },
    errors: {
      name: { pt: 'Escreva seu nome.', en: 'Enter your name.' },
      email: { pt: 'Escreva seu e-mail, para eu poder responder.', en: 'Enter your email, so I can reply.' },
      emailFormat: { pt: 'Confira o e-mail: o formato é nome@exemplo.com.', en: 'Check the email: the format is name@example.com.' },
      subject: { pt: 'Escreva o assunto.', en: 'Enter a subject.' },
      message: { pt: 'Escreva a mensagem, com pelo menos 10 letras.', en: 'Write your message, at least 10 characters long.' },
    },
  },
  notFound: {
    title: { pt: 'Página não encontrada', en: 'Page not found' },
    heading: { pt: 'Esta página não existe.', en: 'This page does not exist.' },
    back: { pt: 'Ir para o início', en: 'Go to the home page' },
  },
});
