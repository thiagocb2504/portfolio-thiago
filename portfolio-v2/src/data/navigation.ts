import { both } from '@/i18n/locale';

export interface NavItem {
  id: string;
  label: string;
}

/** O `id` é o mesmo da seção na página inicial. */
export const navigation = both<NavItem[]>([
  { id: 'inicio', label: { pt: 'Início', en: 'Home' } },
  { id: 'sobre', label: { pt: 'Sobre', en: 'About' } },
  { id: 'expertise', label: 'Expertise' },
  { id: 'projetos', label: { pt: 'Projetos', en: 'Projects' } },
  { id: 'experiencia', label: { pt: 'Experiência', en: 'Experience' } },
  { id: 'contato', label: { pt: 'Contato', en: 'Contact' } },
]);
