import { motion } from 'motion/react';
import { easeSwiss } from '@/animations/transitions';
import type { Experience } from '@/data/experience';

/** Meses corridos desde o ano 0, para medir distâncias. */
const months = (date: string) => {
  const [year = 0, month = 1] = date.split('-').map(Number);
  return year * 12 + month - 1;
};

const thisMonth = () => new Date().getFullYear() * 12 + new Date().getMonth();

interface TimeScaleProps {
  items: Experience[];
  active: number | null;
}

/** Régua em escala real: cada traço é um mês e cada barra tem o tamanho do período. */
export function TimeScale({ items, active }: TimeScaleProps) {
  const start = Math.min(...items.map((item) => months(item.start)));
  const end = Math.max(thisMonth(), ...items.map((item) => months(item.end ?? item.start))) + 1;
  const total = end - start;
  const at = (month: number) => `${((month - start) / total) * 100}%`;
  const ticks = Array.from({ length: total + 1 }, (_, i) => start + i);

  return (
    <div aria-hidden>
      <div className="space-y-1.5">
        {items.map((item, i) => {
          const from = months(item.start);
          const to = item.end ? months(item.end) : end;
          // um período que começa e termina no mesmo mês ainda ocupa um mês
          const width = Math.max(1, to - from);
          return (
            <div key={item.start} className="relative h-3.5">
              <motion.span
                className={`absolute inset-y-0 origin-left transition-colors duration-200 ${active === i || (active === null && !item.end) ? 'bg-accent' : 'bg-muted'}`}
                style={{ left: at(from), width: `${(width / total) * 100}%` }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: (items.length - 1 - i) * 0.35, ease: easeSwiss }}
              />
            </div>
          );
        })}
      </div>
      <motion.div
        className="relative mt-3 h-10 border-t border-primary/40"
        initial={{ clipPath: 'inset(0% 100% -20% 0%)' }}
        whileInView={{ clipPath: 'inset(0% 0% -20% 0%)' }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: easeSwiss }}
      >
        {ticks.map((month) => {
          const year = month % 12 === 0;
          return (
            <span key={month} className={`absolute top-0 w-px bg-primary/40 ${year ? 'h-4' : 'h-2'}`} style={{ left: at(month) }}>
              {year && <span className={`label absolute top-5 text-secondary ${end - month < 3 ? '-translate-x-full' : '-translate-x-1/2'}`}>{month / 12}</span>}
            </span>
          );
        })}
      </motion.div>
    </div>
  );
}
