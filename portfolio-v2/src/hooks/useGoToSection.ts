import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { scrollToSection } from '@/animations/scroll';
import { homePath, isHome, localeOf } from '@/i18n/locale';

/** Leva a uma seção da página inicial, a partir de qualquer página. */
export function useGoToSection(): (id: string) => void {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return useCallback(
    (id) => {
      if (isHome(pathname)) scrollToSection(id);
      else void navigate(homePath(localeOf(pathname)), { state: { section: id } });
    },
    [pathname, navigate],
  );
}
