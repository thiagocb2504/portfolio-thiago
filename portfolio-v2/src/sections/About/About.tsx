import { motion } from 'motion/react';
import { rise, stagger } from '@/animations/variants';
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
            <span aria-hidden className={`mb-2 block h-1 ${now ? 'bg-accent' : 'bg-muted'}`} />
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

          <motion.div
            className="col-span-full desktop:col-span-6 desktop:col-start-7"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
          >
            {about.paragraphs.map((text, i) => (
              <motion.p key={i} variants={rise} className={i ? 'mt-5 max-w-[60ch] text-secondary' : 'max-w-[44ch] text-lead'}>
                {text}
              </motion.p>
            ))}

            <dl className="mt-12 desktop:mt-16">
              {about.rows.map((row, i) => (
                <motion.div
                  key={i}
                  variants={rise}
                  className="grid gap-x-6 gap-y-2 border-t border-border py-6 tablet:grid-cols-[7rem_1fr]"
                >
                  <dt className="label pt-1.5 text-secondary">{row.term}</dt>
                  <dd>
                    <p className="font-display text-h3 font-medium">{row.title}</p>
                    <p className="mt-2 max-w-[52ch] text-secondary">{row.detail}</p>
                    {row.track && about.semester && <SemesterTrack current={about.semester} />}
                  </dd>
                </motion.div>
              ))}
            </dl>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
