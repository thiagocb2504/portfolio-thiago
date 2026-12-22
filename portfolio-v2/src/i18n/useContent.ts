import { useLocation } from 'react-router';
import { about } from '@/data/about';
import { experience } from '@/data/experience';
import { interfaceText } from '@/data/interface';
import { navigation } from '@/data/navigation';
import { personal } from '@/data/personal';
import { projects } from '@/data/projects';
import { technologyGroups, usages } from '@/data/technologies';
import { homePath, localeOf, projectPath, type Locale } from './locale';

function contentIn(locale: Locale) {
  return {
    locale,
    home: homePath(locale),
    projectPath: (slug: string) => projectPath(locale, slug),
    /** Textos de botões, títulos e avisos. */
    ui: interfaceText[locale],
    about: about[locale],
    experience: experience[locale],
    navigation: navigation[locale],
    personal: personal[locale],
    projects: projects[locale],
    technologyGroups: technologyGroups[locale],
    usages: usages[locale],
  };
}

const content = { pt: contentIn('pt'), en: contentIn('en') };

/** Todo o conteúdo na língua da página, que vem do endereço. */
export const useContent = () => content[localeOf(useLocation().pathname)];
