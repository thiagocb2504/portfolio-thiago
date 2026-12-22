import { ArrowUpRight } from 'lucide-react';
import type { Project, ProjectLink } from '@/data/projects';
import { useContent } from '@/i18n/useContent';

function External({ link }: { link: ProjectLink }) {
  const { ui } = useContent();
  return (
    <a href={link.href} target="_blank" rel="noreferrer" className="group/link inline-flex min-h-11 items-center gap-2">
      <span className="link-line">{link.label}</span>
      <ArrowUpRight
        aria-hidden
        strokeWidth={1.75}
        className="size-4 text-accent transition-transform duration-300 ease-swiss group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
      />
      <span className="sr-only">{ui.newTab}</span>
    </a>
  );
}

/** Site no ar e código. Só aparece o que existe. */
export function ProjectLinks({ project }: { project: Project }) {
  const links = [...(project.live ? [project.live] : []), ...project.code];
  if (!links.length) return null;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-7">
        {links.map((link) => (
          <External key={link.href} link={link} />
        ))}
      </div>
      {project.live?.note && <p className="mt-1 text-sm text-secondary">{project.live.note}</p>}
    </div>
  );
}
