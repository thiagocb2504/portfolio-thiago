import gsap from 'gsap';
import { useLayoutEffect, type RefObject } from 'react';
import type { HeroRasterHandle } from './HeroRaster';

/** Abertura do Hero: os textos na hora; depois grid, linhas técnicas, retícula, título e lente numa linha do tempo só. */
export function useHeroIntro(
  root: RefObject<HTMLElement | null>,
  raster: RefObject<HeroRasterHandle | null>,
  reducedMotion: boolean,
): void {
  useLayoutEffect(() => {
    const element = root.current;
    const handle = raster.current;
    if (!element || !handle || reducedMotion) return;

    let cancelled = false;
    const context = gsap.context(() => {
      gsap.set('[data-hero=grid]', { clipPath: 'inset(0% 0% 100% 0%)' });
      gsap.set('[data-hero=rule-x]', { scaleX: 0 });
      gsap.set('[data-hero=mark]', { opacity: 0 });
      gsap.set('[data-hero=letter]', { yPercent: 112 });
      // os textos não esperam o retrato nem as fontes: são o conteúdo principal da tela
      gsap.from('[data-hero=text]', { opacity: 0, y: 14, duration: 0.6, stagger: 0.05, ease: 'power3.out', clearProps: 'transform' });
    }, element);

    const fonts = Promise.race([
      document.fonts.load('700 100px "Space Grotesk Variable"'),
      new Promise((done) => setTimeout(done, 1200)),
    ]);
    void Promise.all([fonts, handle.ready]).then(() => {
      if (cancelled) return;
      context.add(() => {
        gsap
          .timeline({ defaults: { ease: 'power3.out' } })
          .to('[data-hero=grid]', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power2.inOut' }, 0)
          .to('[data-hero=rule-x]', { scaleX: 1, duration: 0.9, stagger: 0.12 }, 0.2)
          .to(handle.stage, { progress: 1, duration: 1.7, ease: 'power1.inOut', onUpdate: handle.render }, 0.25)
          .to('[data-hero=letter]', { yPercent: 0, duration: 0.95, stagger: 0.05, ease: 'power4.out' }, 0.45)
          .to('[data-hero=mark]', { opacity: 1, duration: 0.4, stagger: 0.06 }, 1)
          .to(handle.stage, { lens: 1, duration: 0.9, ease: 'back.out(1.5)', onUpdate: handle.render }, 1.5);
      });
    });

    return () => {
      cancelled = true;
      context.revert();
    };
  }, [root, raster, reducedMotion]);
}
