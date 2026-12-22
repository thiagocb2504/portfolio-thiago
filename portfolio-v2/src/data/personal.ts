import { both } from '@/i18n/locale';

export interface SocialLink {
  label: string;
  href: string;
}

export interface Availability {
  /** "on" acende o indicador; "off" deixa só o texto. */
  status: 'on' | 'off';
  label: string;
}

export interface Personal {
  firstName: string;
  lastName: string;
  mark: string;
  role: [string, string];
  statement: string;
  location: { city: string; coordinates: [string, string]; timeZone: string };
  /** `null` esconde o indicador em todo o site. */
  availability: Availability | null;
  email: string;
  resumeUrl: string | null;
  socials: SocialLink[];
}

/** Dados pessoais exibidos no site. Só entra aqui o que foi confirmado. */
export const personal = both<Personal>({
  firstName: 'Thiago',
  lastName: 'Brito',
  mark: 'TB',
  role: ['Software Developer', 'Digital Creator'],
  statement: {
    pt: 'Desenvolvendo soluções digitais através de tecnologia, criatividade e pensamento estratégico.',
    en: 'Building digital solutions through technology, creativity and strategic thinking.',
  },
  location: {
    city: { pt: 'Brasília, DF', en: 'Brasília, Brazil' },
    coordinates: ['15.7939° S', '47.8828° W'],
    timeZone: 'America/Sao_Paulo',
  },
  availability: { status: 'on', label: { pt: 'Hoje na CDS Solutions', en: 'Now at CDS Solutions' } },
  email: 'thiagodacostab2504@gmail.com',
  resumeUrl: 'https://thiagobrito.is-a.dev/assets/CV_TI_THIAGO_BRITO.pdf',
  socials: [
    { label: 'WhatsApp', href: 'https://wa.me/5561999320341' },
    { label: 'GitHub', href: 'https://github.com/thiagocb2504' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/thiago-da-costa-brito/' },
  ],
});
