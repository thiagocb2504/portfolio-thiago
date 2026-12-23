import { MotionConfig } from 'motion/react';
import { lazy, Suspense, useEffect, useLayoutEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { startSmoothScroll } from '@/animations/scroll';
import { Brief } from '@/components/Brief/Brief';
import { CustomCursor } from '@/components/CustomCursor/CustomCursor';
import { Footer } from '@/components/Footer/Footer';
import { Header } from '@/components/Header/Header';
import { languageTag } from '@/i18n/locale';
import { useContent } from '@/i18n/useContent';
import { countPage, startAnalytics } from '@/lib/analytics';
import { Home } from '@/pages/Home';
import { NotFound } from '@/pages/NotFound';

// só quem abre um estudo de caso baixa a página dele
const ProjectPage = lazy(() => import('@/pages/ProjectPage').then((module) => ({ default: module.ProjectPage })));

export function App() {
  const { locale, ui } = useContent();
  const { pathname } = useLocation();

  useEffect(startAnalytics, []);

  useEffect(() => {
    // um instante depois, para o título já ser o da página nova
    const timer = setTimeout(() => countPage(pathname), 400);
    return () => clearTimeout(timer);
  }, [pathname]);

  useLayoutEffect(() => {
    document.documentElement.lang = languageTag[locale];
  }, [locale]);

  useLayoutEffect(() => {
    // cada página decide onde a rolagem começa
    history.scrollRestoration = 'manual';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    return startSmoothScroll();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#conteudo"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('conteudo')?.focus();
        }}
        className="fixed top-2 left-2 z-[60] -translate-y-24 bg-accent px-4 py-3 font-medium text-background focus:translate-y-0"
      >
        {ui.skip}
      </a>
      <Header />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <Suspense fallback={<div className="min-h-svh" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projetos/:slug" element={<ProjectPage />} />
            <Route path="/en" element={<Home />} />
            <Route path="/en/projects/:slug" element={<ProjectPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <Brief />
      <CustomCursor />
    </MotionConfig>
  );
}
