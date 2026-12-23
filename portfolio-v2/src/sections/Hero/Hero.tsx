import { ArrowDown } from 'lucide-react';
import { useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { Link } from 'react-router';
import { scrollToSection } from '@/animations/scroll';
import { Availability } from '@/components/Availability/Availability';
import { Button } from '@/components/Button/Button';
import { GridBackground } from '@/components/GridBackground/GridBackground';
import { BRIEF_HASH } from '@/hooks/useBrief';
import { useContent } from '@/i18n/useContent';
import { HeroRaster, type HeroRasterHandle } from './HeroRaster';
import { HeroTitle } from './HeroTitle';
import { StatusPanel } from './StatusPanel';
import { RegistrationMarks, Ruler } from './TechnicalMarks';
import { useHeroIntro } from './useHeroIntro';

interface HeroProps {
  /** Seção para onde o indicador de rolagem leva. */
  next: { id: string; label: string };
}

export function Hero({ next }: HeroProps) {
  const { home, personal, ui } = useContent();
  const root = useRef<HTMLElement>(null);
  const raster = useRef<HeroRasterHandle>(null);
  const reducedMotion = useReducedMotion() ?? false;
  useHeroIntro(root, raster, reducedMotion);

  const { scrollYProgress } = useScroll({ target: root, offset: ['start start', 'end start'] });
  const left = useTransform(scrollYProgress, [0, 1], ['0%', reducedMotion ? '0%' : '-9%']);
  const right = useTransform(scrollYProgress, [0, 1], ['0%', reducedMotion ? '0%' : '9%']);

  return (
    <section
      ref={root}
      id="inicio"
      tabIndex={-1}
      aria-label={`${personal.firstName} ${personal.lastName}`}
      className="relative isolate flex min-h-svh touch-pan-y flex-col overflow-clip border-b border-border pt-(--header-height) outline-none desktop:min-h-[max(100svh,620px)]"
    >
      <div data-hero="grid" className="absolute inset-0 -z-20">
        <GridBackground />
      </div>
      <div className="absolute inset-0 -z-10">
        <HeroRaster ref={raster} area={root} reducedMotion={reducedMotion} />
      </div>
      <Ruler />

      <div className="shell flex flex-1 flex-col">
        <div className="grid-system pt-5 desktop:pt-8">
          <p data-hero="text" className="label col-span-full -ml-2 w-max self-start bg-background px-2 py-1 desktop:col-span-3">
            {personal.role[0]} /<br />
            {personal.role[1]}
          </p>
          <div data-hero="text" className="col-start-4 col-end-7 hidden desktop:block">
            <StatusPanel className="max-w-[19rem]" />
          </div>
        </div>

        <div className="mt-auto pt-[29svh] pb-4 tablet:pt-[30svh] desktop:pt-6 desktop:pb-7">
          <HeroTitle shift={[left, right]} />
        </div>
      </div>

      <div className="relative bg-background">
        <span data-hero="rule-x" aria-hidden className="absolute inset-x-0 top-0 h-px origin-left bg-primary/40" />
        <RegistrationMarks />
        <div className="shell grid-system items-center gap-y-6 pt-7 pb-5 desktop:py-7">
          <div data-hero="text" className="col-span-full tablet:col-span-4 desktop:col-span-5 xl:col-span-6">
            <p className="max-w-[34ch] text-lead desktop:max-w-[46ch]">{personal.statement}</p>
            <Link to={{ hash: BRIEF_HASH }} state={{ brief: true }} aria-haspopup="dialog" className="mt-1 inline-flex min-h-11 items-center text-sm hover:text-accent">
              <span className="link-line">{ui.brief.open}</span>
            </Link>
          </div>
          <div data-hero="text" className="col-span-full flex flex-wrap gap-3 desktop:col-span-4 desktop:col-start-6 desktop:flex-nowrap xl:col-start-7">
            <Button
              to={`${home}#contato`}
              arrow="down"
              onClick={(event) => {
                event.preventDefault();
                scrollToSection('contato');
              }}
            >
              {ui.hero.contact}
            </Button>
            {personal.resumeUrl && (
              <Button href={personal.resumeUrl} variant="outline" arrow="out">
                {ui.hero.resume}
              </Button>
            )}
          </div>
          <div data-hero="text" className="col-span-full flex items-center justify-between desktop:col-span-2 desktop:col-start-11 desktop:justify-end">
            <a
              href={`#${next.id}`}
              onClick={(event) => {
                event.preventDefault();
                scrollToSection(next.id);
              }}
              className="label group flex min-h-11 items-center gap-3 whitespace-nowrap"
            >
              {next.label}
              <ArrowDown aria-hidden className="size-4 text-accent transition-transform duration-300 ease-swiss group-hover:translate-y-1" strokeWidth={1.75} />
            </a>
            <Availability className="flex desktop:hidden" />
          </div>
        </div>
      </div>
    </section>
  );
}
