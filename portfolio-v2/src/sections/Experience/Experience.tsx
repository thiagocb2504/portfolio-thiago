import { motion } from 'motion/react';
import { useState } from 'react';
import { rise, stagger } from '@/animations/variants';
import { SectionHeading } from '@/components/SectionHeading/SectionHeading';
import { languageTag } from '@/i18n/locale';
import { useContent } from '@/i18n/useContent';
import { TimeScale } from './TimeScale';

function formatMonth(date: string, language: string): string {
  const [year = 0, month = 1] = date.split('-').map(Number);
  const name = new Intl.DateTimeFormat(language, { month: 'short' }).format(new Date(year, month - 1, 1));
  return `${name.replace('.', '')} ${year}`;
}

export function Experience() {
  const { experience, locale, ui } = useContent();
  const month = (date: string) => <time dateTime={date}>{formatMonth(date, languageTag[locale])}</time>;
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
              className="grid-system gap-y-5 border-t border-border py-8 desktop:py-10"
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              onPointerEnter={() => setActive(i)}
            >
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
              <motion.ul variants={rise} className="col-span-full space-y-2.5 text-secondary desktop:col-span-4">
                {item.highlights.map((text) => (
                  <li key={text} className="flex gap-3.5">
                    <span aria-hidden className="mt-[0.75em] h-px w-3 flex-none bg-muted" />
                    {text}
                  </li>
                ))}
              </motion.ul>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
