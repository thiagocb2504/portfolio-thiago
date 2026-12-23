import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { jumpTo } from '@/animations/scroll';
import { maskUp, rise, stagger } from '@/animations/variants';
import { onEnter, Rule } from '@/components/Reveal/Reveal';
import { LineReveal } from '@/components/LineReveal/LineReveal';
import { ProjectLinks } from '@/components/ProjectCard/ProjectLinks';
import { useGoToSection } from '@/hooks/useGoToSection';
import { useContent } from '@/i18n/useContent';
import { NotFound } from './NotFound';

function Step({ label, children }: { label: string; children: ReactNode }) {
  return (
    <motion.section
      className="grid-system relative gap-y-5 py-10 desktop:py-14"
      variants={stagger}
      {...onEnter}
    >
      <Rule />
      <motion.h2 variants={rise} className="label col-span-full pt-1 text-secondary desktop:col-span-3">
        {label}
      </motion.h2>
      <motion.div variants={rise} className="col-span-full desktop:col-span-9">
        {children}
      </motion.div>
    </motion.section>
  );
}

export function ProjectPage() {
  const { slug } = useParams();
  const goTo = useGoToSection();
  const heading = useRef<HTMLHeadingElement>(null);
  const { home, projectPath, projects, ui } = useContent();
  const withCase = projects.filter((project) => project.caseStudy);
  const index = withCase.findIndex((project) => project.slug === slug);
  const project = withCase[index];

  useLayoutEffect(() => {
    if (project) document.title = `${project.title} | Thiago Brito`;
  }, [project]);

  // separado do título: trocar de língua não pode levar a página de volta ao topo
  const found = Boolean(project);
  useLayoutEffect(() => {
    if (!found) return;
    jumpTo(0);
    heading.current?.focus({ preventScroll: true });
  }, [slug, found]);

  if (!project?.caseStudy) return <NotFound />;
  const { problem, decisions, result } = project.caseStudy;
  const [cover, ...gallery] = project.images;
  const next = withCase[(index + 1) % withCase.length]!;
  const render = cover && cover.width < 1000;

  return (
    <article key={project.slug} className="pt-(--header-height)">
      <div className="shell pt-6 desktop:pt-10">
        <Link
          to={`${home}#projetos`}
          onClick={(event) => {
            event.preventDefault();
            goTo('projetos');
          }}
          className="group -ml-1 inline-flex min-h-11 items-center gap-2.5 px-1 text-sm hover:text-accent"
        >
          <ArrowLeft aria-hidden strokeWidth={1.75} className="size-4 text-accent transition-transform duration-300 ease-swiss group-hover:-translate-x-1" />
          {ui.projects.all}
        </Link>

        <motion.header className="grid-system mt-8 items-end gap-y-8 pb-10 desktop:mt-14 desktop:pb-14" variants={stagger} initial="hidden" animate="visible">
          <h1
            ref={heading}
            tabIndex={-1}
            className="col-span-full overflow-clip pb-[0.12em] font-display text-h1 font-bold text-balance outline-none desktop:col-span-8"
          >
            <motion.span variants={maskUp} className="block">
              {project.title}
            </motion.span>
          </h1>
          <motion.p variants={rise} className="label col-span-full text-secondary desktop:col-span-3 desktop:col-start-10 desktop:pb-5 desktop:text-right">
            {project.category}
            {project.year && `, ${project.year}`}
          </motion.p>
          <motion.p variants={rise} className="col-span-full max-w-[40ch] text-lead desktop:col-span-5">
            {project.summary}
          </motion.p>
          <motion.div variants={rise} className="col-span-full desktop:col-span-6 desktop:col-start-7">
            <p className="label text-secondary">{project.stack.join(', ')}</p>
            <div className="mt-3">
              <ProjectLinks project={project} />
            </div>
          </motion.div>
        </motion.header>

        {cover && (
          <div className="grid-system">
            <LineReveal
              eager
              picture={cover}
              sizes={render ? '(min-width: 64rem) 50vw, 94vw' : '(min-width: 100rem) 1600px, 94vw'}
              className={render ? 'col-span-full desktop:col-span-6 desktop:col-start-4' : 'col-span-full border border-border'}
            />
          </div>
        )}

        <div className="mt-16 desktop:mt-24">
          <Step label={ui.projects.problem}>
            <p className="max-w-[34ch] font-display text-h3 font-medium text-pretty desktop:max-w-[44ch]">{problem}</p>
          </Step>
          <Step label={ui.projects.decisions}>
            <ul className="grid gap-x-(--grid-gap) gap-y-10 tablet:grid-cols-2">
              {decisions.map((decision) => (
                <motion.li key={decision.title} variants={rise} {...onEnter}>
                  <h3 className="font-display text-xl leading-tight font-medium text-balance">{decision.title}</h3>
                  <p className="mt-2.5 max-w-[46ch] text-secondary">{decision.text}</p>
                </motion.li>
              ))}
            </ul>
          </Step>
          {gallery.length > 0 && (
            <div className={`grid gap-(--grid-gap) pb-14 ${gallery.length > 1 ? 'desktop:grid-cols-2' : ''}`}>
              {gallery.map((picture) => (
                <LineReveal
                  key={picture.src}
                  picture={picture}
                  sizes={gallery.length > 1 ? '(min-width: 64rem) 47vw, 94vw' : '(min-width: 100rem) 1600px, 94vw'}
                  className="border border-border"
                />
              ))}
            </div>
          )}
          <Step label={ui.projects.result}>
            <p className="max-w-[34ch] font-display text-h3 font-medium text-pretty desktop:max-w-[44ch]">{result}</p>
          </Step>
        </div>
      </div>

      <Link to={projectPath(next.slug)} className="group mt-10 block border-t border-border bg-surface transition-colors duration-300 hover:bg-accent hover:text-background">
        <span className="shell flex items-end justify-between gap-6 py-10 desktop:py-16">
          <span>
            <span className="label block text-secondary transition-colors duration-300 group-hover:text-background">{ui.projects.next}</span>
            <span className="mt-3 block font-display text-h2 font-bold">{next.title}</span>
          </span>
          <ArrowRight aria-hidden strokeWidth={1.25} className="size-10 flex-none transition-transform duration-300 ease-swiss group-hover:translate-x-2 desktop:size-16" />
        </span>
      </Link>
    </article>
  );
}
