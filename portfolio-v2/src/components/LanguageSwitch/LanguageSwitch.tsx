import { Link, useLocation } from 'react-router';
import { languageTag, locales, pathIn } from '@/i18n/locale';
import { useContent } from '@/i18n/useContent';

const names = { pt: 'Português', en: 'English' };

/** Troca a língua sem sair da página nem da altura em que a pessoa está. */
export function LanguageSwitch() {
  const { locale, ui } = useContent();
  const { pathname, hash } = useLocation();
  return (
    <nav aria-label={ui.language} className="label flex items-center">
      {locales.map((option, i) => (
        <span key={option} className="flex items-center">
          {i > 0 && (
            <span aria-hidden className="text-muted">
              /
            </span>
          )}
          <Link
            to={pathIn(option, pathname) + hash}
            lang={languageTag[option]}
            hrefLang={languageTag[option]}
            aria-current={option === locale ? 'true' : undefined}
            className="flex min-h-11 items-center px-2 text-secondary transition-colors duration-200 hover:text-accent aria-[current]:text-primary"
          >
            {option.toUpperCase()}
            <span className="sr-only">, {names[option]}</span>
          </Link>
        </span>
      ))}
    </nav>
  );
}
