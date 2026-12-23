import { motion } from 'motion/react';
import { easeSwiss } from '@/animations/transitions';
import { rise } from '@/animations/variants';
import { onEnter, RevealGroup, Rule } from '@/components/Reveal/Reveal';
import { RevealText } from '@/components/RevealText/RevealText';
import { SectionHeading } from '@/components/SectionHeading/SectionHeading';
import { useContent } from '@/i18n/useContent';
import { Portrait } from './Portrait';

function SemesterTrack({ current }: { current: number }) {
  const { track, semester, now: nowLabel } = useContent().ui.about;
  return (
    <ol aria-label={track(current)} className="mt-5 flex gap-1.5">
      {Array.from({ length: current }, (_, i) => {
        const now = i + 1 === current;
        return (
          <li key={i} className="label flex-1">
            <motion.span
              aria-hidden
              className={`mb-2 block h-1 origin-left ${now ? 'bg-accent' : 'bg-muted'}`}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.3 + i * 0.3, ease: easeSwiss }}
            />
            <span className={now ? 'text-primary' : 'text-secondary'}>
              {semester(i + 1)}
              {now && ` ${nowLabel}`}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function About() {
  const { about } = useContent();
  return (
    <section id="sobre" tabIndex={-1} aria-labelledby="titulo-sobre" className="py-(--space-section) outline-none">
      <div className="shell">
        <SectionHeading index="01" label="ABOUT ME" title={<RevealText text={about.statement} />} id="titulo-sobre" />

        <div className="grid-system mt-14 items-start gap-y-12 desktop:mt-24">
          <Portrait className="col-span-full self-stretch tablet:col-span-4 desktop:col-span-5" />

          <div className="col-span-full desktop:col-span-6 desktop:col-start-7">
            {about.paragraphs.map((text, i) => (
              <motion.p key={i} variants={rise} {...onEnter} className={i ? 'mt-5 max-w-[60ch] text-secondary' : 'max-w-[44ch] text-lead'}>
                {text}
              </motion.p>
            ))}

            <dl className="mt-12 desktop:mt-16">
              {about.rows.map((row, i) => (
                <RevealGroup key={i} className="relative grid gap-x-6 gap-y-2 py-6 tablet:grid-cols-[7rem_1fr]">
                  {/* dentro de um grupo de <dl> só cabem dt e dd: a régua mora no dt */}
                  <dt className="label pt-1.5 text-secondary">
                    <Rule />
                    <motion.span variants={rise} className="block">
                      {row.term}
                    </motion.span>
                  </dt>
                  <motion.dd variants={rise}>
                    <p className="font-display text-h3 font-medium">{row.title}</p>
                    <p className="mt-2 max-w-[52ch] text-secondary">{row.detail}</p>
                    {row.track && about.semester && <SemesterTrack current={about.semester} />}
                  </motion.dd>
                </RevealGroup>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
