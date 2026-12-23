import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router';
import { rise, stagger } from '@/animations/variants';
import { Object3D } from '@/components/Object3D/Object3D';
import { onEnter, Reveal, Rule } from '@/components/Reveal/Reveal';
import type { Project } from '@/data/projects';
import { useContent } from '@/i18n/useContent';

/** Os outros projetos em lista. No desktop, o objeto ao lado acompanha a linha apontada. */
export function ProjectIndex({ projects }: { projects: Project[] }) {
  const { projectPath, ui } = useContent();
  const [active, setActive] = useState(projects[0]?.slug);
  return (
    <div className="grid-system">
      <div className="col-span-full desktop:col-span-7">
        <motion.h3 variants={stagger} {...onEnter} className="label relative pb-3 text-secondary">
          <motion.span variants={rise} className="block">
            {ui.projects.others}
          </motion.span>
          <Rule className="top-auto! bottom-0 bg-primary" />
        </motion.h3>
        <ul>
          {projects.map((project) => {
            const cover = project.images[0];
            return (
              <motion.li key={project.slug} variants={stagger} {...onEnter} className="relative">
                <Rule className="top-auto! bottom-0 bg-border" />
                <motion.div variants={rise}>
                  <Link
                    to={projectPath(project.slug)}
                    onPointerEnter={() => setActive(project.slug)}
                    onFocus={() => setActive(project.slug)}
                    className="group flex items-center gap-5 py-5 transition-colors duration-200 hover:text-accent focus-visible:text-accent"
                  >
                    {cover && (
                      <Object3D mini alt="" picture={cover} className="aspect-square w-20 flex-none border border-border desktop:hidden" />
                    )}
                    <span className="min-w-0 flex-1 desktop:flex desktop:items-baseline desktop:justify-between desktop:gap-6">
                      <span className="block font-display text-h3 font-medium transition-transform duration-300 ease-swiss desktop:text-[2.25rem] desktop:leading-tight desktop:group-hover:translate-x-3">
                        {project.title}
                      </span>
                      <span className="label mt-1.5 block text-secondary">
                        {project.category}
                        {project.year && `, ${project.year}`}
                      </span>
                    </span>
                    <ArrowRight
                      aria-hidden
                      strokeWidth={1.5}
                      className="size-6 flex-none text-muted transition-[transform,color] duration-300 ease-swiss group-hover:translate-x-1 group-hover:text-accent group-focus-visible:text-accent"
                    />
                  </Link>
                </motion.div>
              </motion.li>
            );
          })}
        </ul>
      </div>

      <Reveal aria-hidden className="col-span-5 col-start-8 hidden self-end desktop:block">
        <div className="relative aspect-[640/337] overflow-clip">
          {projects.map((project) => {
            const cover = project.images[0];
            return (
              cover && (
                <Object3D
                  key={project.slug}
                  alt=""
                  picture={cover}
                  active={project.slug === active}
                  className={`fade-sides absolute! inset-0 transition-[opacity,transform] duration-500 ease-swiss ${project.slug === active ? '' : 'pointer-events-none translate-y-4 opacity-0'}`}
                />
              )
            );
          })}
        </div>
      </Reveal>
    </div>
  );
}
