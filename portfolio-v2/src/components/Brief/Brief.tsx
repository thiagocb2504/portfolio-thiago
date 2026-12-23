import { X } from 'lucide-react';
import { AnimatePresence, motion, useIsPresent } from 'motion/react';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router';
import { panel } from '@/animations/transitions';
import { rise, stagger } from '@/animations/variants';
import { Availability } from '@/components/Availability/Availability';
import { Button } from '@/components/Button/Button';
import { useBrief } from '@/hooks/useBrief';
import { useOverlay } from '@/hooks/useOverlay';
import { useContent } from '@/i18n/useContent';
import { formatMonth } from '@/lib/date';

function Block({ title, className = '', children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <motion.section variants={rise} className={`border-t border-border pt-4 ${className}`}>
      <h3 className="label text-secondary">{title}</h3>
      {children}
    </motion.section>
  );
}

function Panel({ onClose }: { onClose: () => void }) {
  const { about, experience, locale, personal, projectPath, projects, ui } = useContent();
  const text = ui.brief;
  const closeButton = useRef<HTMLButtonElement>(null);
  const open = useIsPresent();
  const opener = useRef(document.activeElement);
  useOverlay('header, main, footer', open, onClose);
  useLayoutEffect(() => {
    if (open) closeButton.current?.focus({ preventScroll: true });
    else if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
  }, [open]);

  const featured = projects.filter((project) => project.featured).slice(0, 3);
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-resumo"
      data-lenis-prevent
      className="fixed inset-0 z-[52] overflow-y-auto overscroll-contain bg-surface"
      initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      transition={panel}
    >
      <motion.div className="shell flex min-h-full flex-col gap-8 pt-4 pb-10 desktop:gap-10" variants={stagger} initial="hidden" animate="visible">
        <div className="flex items-center justify-between gap-4">
          <p className="label text-secondary">{text.label}</p>
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            className="-mr-3 flex min-h-11 cursor-pointer items-center gap-2.5 px-3 text-sm font-medium hover:text-accent"
          >
            {ui.nav.close}
            <X aria-hidden strokeWidth={1.75} className="size-5 text-accent" />
          </button>
        </div>

        <motion.div variants={rise} className="grid-system items-end gap-y-6">
          <div className="col-span-full desktop:col-span-7">
            <h2 id="titulo-resumo" className="font-display text-h2 font-bold">
              {personal.firstName} {personal.lastName}
            </h2>
            <p className="mt-4 max-w-[50ch] text-lead">{personal.statement}</p>
          </div>
          <div className="col-span-full space-y-2 desktop:col-span-4 desktop:col-start-9">
            <p className="text-secondary">{personal.location.city}</p>
            <Availability className="flex" />
          </div>
        </motion.div>

        <div className="grid-system gap-y-9">
          <Block title={text.experience} className="col-span-full desktop:col-span-4">
            <ul className="mt-4 space-y-4">
              {experience.map((job) => (
                <li key={job.start}>
                  <p className="font-medium">{job.role}</p>
                  <p className="text-sm text-secondary">{job.company}</p>
                  <p className="label mt-1 text-secondary">
                    {formatMonth(job.start, locale)} {ui.experience.to} {job.end ? formatMonth(job.end, locale) : ui.experience.present}
                  </p>
                </li>
              ))}
            </ul>
          </Block>

          <Block title={text.projects} className="col-span-full desktop:col-span-4">
            <ul className="mt-4 space-y-4">
              {featured.map((project) => (
                <li key={project.slug}>
                  <Link to={projectPath(project.slug)} className="font-medium">
                    <span className="link-line">{project.title}</span>
                  </Link>
                  <p className="mt-1 text-sm text-secondary">{project.summary}</p>
                </li>
              ))}
            </ul>
          </Block>

          <Block title={text.profile} className="col-span-full desktop:col-span-4">
            <dl className="mt-4 space-y-4">
              {about.rows.map((row) => (
                <div key={row.term}>
                  <dt className="font-medium">{row.title}</dt>
                  <dd className="mt-1 text-sm text-secondary">{row.detail}</dd>
                </div>
              ))}
            </dl>
          </Block>
        </div>

        <motion.div variants={rise} className="mt-auto flex flex-wrap items-center gap-x-7 gap-y-4 border-t border-primary pt-6">
          {personal.resumeUrl && (
            <Button href={personal.resumeUrl} arrow="out">
              {ui.hero.resume}
            </Button>
          )}
          <a href={`mailto:${personal.email}`} className="inline-flex min-h-11 items-center">
            <span className="link-line break-all">{personal.email}</span>
          </a>
          {personal.socials.map((social) => (
            <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center">
              <span className="link-line">{social.label}</span>
              <span className="sr-only">{ui.newTab}</span>
            </a>
          ))}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Resumo de uma tela para quem tem pouco tempo. Só reúne dados que já estão no site. */
export function Brief() {
  const { open, close } = useBrief();
  return <AnimatePresence>{open && <Panel onClose={close} />}</AnimatePresence>;
}
