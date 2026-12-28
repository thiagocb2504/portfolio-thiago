import { both } from '@/i18n/locale';

/** Botões, títulos e avisos. Os conteúdos ficam nos outros arquivos desta pasta. */
export const interfaceText = both({
  title: 'Thiago Brito | Software Developer & Digital Creator',
  skip: { pt: 'Pular para o conteúdo', en: 'Skip to content' },
  nav: {
    main: { pt: 'Principal', en: 'Main' },
    menu: 'Menu',
    close: { pt: 'Fechar', en: 'Close' },
    home: { pt: 'voltar ao início', en: 'back to the start' },
  },
  projects: {
    caseStudy: { pt: 'Estudo de caso', en: 'Case study' },
    problem: { pt: 'O problema', en: 'The problem' },
    decisions: { pt: 'As decisões', en: 'The decisions' },
    result: { pt: 'O resultado', en: 'The result' },
  },
  experience: {
    to: { pt: 'até', en: 'to' },
    present: { pt: 'hoje', en: 'present' },
  },
  contact: {
    title: { pt: 'Vamos transformar ideias em soluções digitais.', en: 'Let’s turn ideas into digital solutions.' },
    email: { pt: 'E-mail', en: 'Email' },
    form: { pt: 'Escreva por aqui', en: 'Write to me here' },
    subject: { pt: 'Assunto', en: 'Subject' },
    message: { pt: 'Mensagem', en: 'Message' },
    openMail: { pt: 'Abrir no meu e-mail', en: 'Open in my email app' },
    mailHint: {
      pt: 'Ela abre pronta no seu e-mail: é só conferir e enviar.',
      en: 'It opens ready in your email app: just check it and send.',
    },
  },
  notFound: {
    title: { pt: 'Página não encontrada', en: 'Page not found' },
    heading: { pt: 'Esta página não existe.', en: 'This page does not exist.' },
    back: { pt: 'Ir para o início', en: 'Go to the home page' },
  },
});
