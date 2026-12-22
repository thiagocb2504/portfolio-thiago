import { ProjectCard, type ProjectLayout } from '@/components/ProjectCard/ProjectCard';
import { SectionHeading } from '@/components/SectionHeading/SectionHeading';
import { useContent } from '@/i18n/useContent';
import { ProjectIndex } from './ProjectIndex';

const layouts: ProjectLayout[] = ['full', 'right', 'left'];

export function Projects() {
  const { projects, ui } = useContent();
  const featured = projects.filter((project) => project.featured);
  const others = projects.filter((project) => !project.featured && project.caseStudy);
  return (
    <section id="projetos" tabIndex={-1} aria-labelledby="titulo-projetos" className="border-t border-border py-(--space-section) outline-none">
      <div className="shell">
        <SectionHeading index="03" label="SELECTED WORK" title={ui.projects.title} id="titulo-projetos" />
        <div className="mt-14 space-y-24 desktop:mt-20 desktop:space-y-36">
          {featured.map((project, i) => (
            <ProjectCard key={project.slug} project={project} layout={layouts[i % layouts.length]!} />
          ))}
          {others.length > 0 && <ProjectIndex projects={others} />}
        </div>
      </div>
    </section>
  );
}
