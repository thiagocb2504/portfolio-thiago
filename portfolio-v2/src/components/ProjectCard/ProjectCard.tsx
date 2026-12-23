import { motion } from 'motion/react';
import { Link } from 'react-router';
import { rise } from '@/animations/variants';
import { Button } from '@/components/Button/Button';
import { LineReveal } from '@/components/LineReveal/LineReveal';
import { MaskedWords } from '@/components/MaskedWords/MaskedWords';
import { Reveal, RevealGroup } from '@/components/Reveal/Reveal';
import type { Project } from '@/data/projects';
import { useContent } from '@/i18n/useContent';
import { ProjectLinks } from './ProjectLinks';

/** Três composições sobre o mesmo grid, para os destaques não virarem uma pilha de cartões iguais. */
const layouts = {
  full: {
    image: 'col-span-full',
    heading: 'col-span-full desktop:col-span-6',
    body: 'col-span-full desktop:col-span-5 desktop:col-start-8',
    sizes: '(min-width: 100rem) 1600px, 94vw',
  },
  right: {
    image: 'col-span-full desktop:col-span-7 desktop:col-start-6 desktop:row-span-2 desktop:row-start-1',
    heading: 'col-span-full desktop:col-span-4 desktop:col-start-1 desktop:row-start-1 desktop:self-start',
    body: 'col-span-full desktop:col-span-4 desktop:col-start-1 desktop:row-start-2 desktop:self-end',
    sizes: '(min-width: 64rem) 56vw, 94vw',
  },
  left: {
    image: 'col-span-full desktop:col-span-7 desktop:row-span-2 desktop:row-start-1',
    heading: 'col-span-full desktop:col-span-4 desktop:col-start-9 desktop:row-start-1 desktop:self-start',
    body: 'col-span-full desktop:col-span-4 desktop:col-start-9 desktop:row-start-2 desktop:self-end',
    sizes: '(min-width: 64rem) 56vw, 94vw',
  },
};

export type ProjectLayout = keyof typeof layouts;

export function ProjectCard({ project, layout }: { project: Project; layout: ProjectLayout }) {
  const { projectPath, ui } = useContent();
  const place = layouts[layout];
  const cover = project.images[0];
  const path = project.caseStudy ? projectPath(project.slug) : null;
  const image = cover && <LineReveal picture={cover} sizes={place.sizes} />;

  return (
    <article className="grid-system gap-y-6">
      <div className={`group ${place.image}`}>
        {path ? (
          // o título ao lado leva ao mesmo lugar; aqui o link fica fora da ordem do teclado
          <Link to={path} tabIndex={-1} aria-hidden data-cursor={ui.projects.open} className="block border border-border transition-colors duration-300 hover:border-accent">
            {image}
          </Link>
        ) : (
          <div className="border border-border">{image}</div>
        )}
      </div>

      <RevealGroup className={place.heading}>
        <motion.p variants={rise} className="label text-secondary">
          {project.category}
          {project.year && `, ${project.year}`}
        </motion.p>
        <h3 className={`mt-3 font-display font-bold ${layout === 'full' ? 'text-h1' : 'text-h2'}`}>
          {path ? (
            <Link to={path} className="transition-colors duration-200 hover:text-accent">
              <MaskedWords text={project.title} />
            </Link>
          ) : (
            <MaskedWords text={project.title} />
          )}
        </h3>
      </RevealGroup>

      <div className={place.body}>
        <Reveal>
          <p className="max-w-[46ch] text-lead">{project.summary}</p>
        </Reveal>
        <Reveal>
          <p className="label mt-4 max-w-[60ch] text-secondary">{project.stack.join(', ')}</p>
        </Reveal>
        <Reveal className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2">
          {path && (
            <Button to={path} variant="outline" arrow="next">
              {ui.projects.caseStudy}
            </Button>
          )}
          <ProjectLinks project={project} />
        </Reveal>
      </div>
    </article>
  );
}
