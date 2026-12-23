import { motion } from 'motion/react';
import { useState } from 'react';
import { rise, stagger } from '@/animations/variants';
import { onEnter, Rule } from '@/components/Reveal/Reveal';
import { SectionHeading } from '@/components/SectionHeading/SectionHeading';
import { useContent } from '@/i18n/useContent';
import { formatMonth } from '@/lib/date';
import { TimeScale } from './TimeScale';

export function Experience() {
  const { experience, locale, ui } = useContent();
  const month = (date: string) => <time dateTime={date}>{formatMonth(date, locale)}</time>;
  const [active, setActive] = useState<number | null>(null);
  return (
    <section id="experiencia" tabIndex={-1} aria-labelledby="titulo-experiencia" className="border-t border-border py-(--space-section) outline-none">
      <div className="shell">
        <SectionHeading index="04" label="EXPERIENCE" title={ui.experience.title} id="titulo-experiencia" />

        <div className="mt-14 desktop:mt-20">
          <TimeScale items={experience} active={active} />
        </div>

        <ol className="mt-10 desktop:mt-14" onPointerLeave={() => setActive(null)}>
          {experience.map((item, i) => (
            <motion.li
              key={item.start}
              className="grid-system relative gap-y-5 py-8 desktop:py-10"
              variants={stagger}
              {...onEnter}
              onPointerEnter={() => setActive(i)}
            >
              <Rule />
              <motion.p variants={rise} className={`label col-span-full desktop:col-span-3 desktop:pt-2 ${active === i ? 'text-accent' : 'text-secondary'}`}>
                {month(item.start)} {ui.experience.to} {item.end ? month(item.end) : ui.experience.present}
              </motion.p>
              <motion.div variants={rise} className="col-span-full desktop:col-span-5">
                <h3 className="font-display text-h3 font-medium text-balance">{item.role}</h3>
                <p className="mt-2 text-secondary">
                  {item.company}
                  {item.mode && `, ${item.mode.toLowerCase()}`}
                </p>
                <p className="mt-5 max-w-[46ch]">{item.summary}</p>
              </motion.div>
              <motion.ul variants={stagger} {...onEnter} className="col-span-full space-y-2.5 text-secondary desktop:col-span-4">
                {item.highlights.map((text) => (
                  <motion.li key={text} variants={rise} className="flex gap-3.5">
                    <span aria-hidden className="mt-[0.75em] h-px w-3 flex-none bg-muted" />
                    {text}
                  </motion.li>
                ))}
              </motion.ul>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
