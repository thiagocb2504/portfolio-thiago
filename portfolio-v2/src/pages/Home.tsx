import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { jumpTo, scrollToSection } from '@/animations/scroll';
import { useContent } from '@/i18n/useContent';
import { About } from '@/sections/About/About';
import { Contact } from '@/sections/Contact/Contact';
import { Experience } from '@/sections/Experience/Experience';
import { Expertise } from '@/sections/Expertise/Expertise';
import { Hero } from '@/sections/Hero/Hero';
import { Projects } from '@/sections/Projects/Projects';

/** Altura em que a pessoa estava ao sair, para o Voltar do navegador cair no mesmo lugar. */
let lastScroll = 0;

export function Home() {
  const { ui } = useContent();
  const { state, hash } = useLocation();
  const navigation = useNavigationType();

  useLayoutEffect(() => {
    document.title = ui.title;
  }, [ui]);

  useLayoutEffect(() => {
    const section = (state as { section?: string } | null)?.section ?? hash.slice(1);
    const back = navigation === 'POP' && lastScroll > 0;
    const frame = requestAnimationFrame(() => {
      if (back) jumpTo(lastScroll);
      else if (section) scrollToSection(section);
      else jumpTo(0);
    });
    const remember = () => (lastScroll = window.scrollY);
    addEventListener('scroll', remember, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', remember);
    };
    // só na chegada: rolar pela página não pode disparar isto de novo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Hero next={{ id: 'sobre', label: ui.hero.scroll }} />
      <About />
      <Expertise />
      <Projects />
      <Experience />
      <Contact />
    </>
  );
}
