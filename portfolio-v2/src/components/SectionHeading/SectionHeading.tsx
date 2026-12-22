import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { drawX, maskUp, stagger } from '@/animations/variants';

interface SectionHeadingProps {
  index: string;
  /** Rótulo técnico, em inglês. */
  label: string;
  /** Texto simples sobe de trás da linha. Um elemento cuida da própria entrada. */
  title: ReactNode;
  /** Dá nome à seção, por `aria-labelledby`. */
  id: string;
}

/** Abertura padrão das seções: régua, índice e título. */
export function SectionHeading({ index, label, title, id }: SectionHeadingProps) {
  return (
    <motion.header
      className="grid-system gap-y-8"
      variants={stagger}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
    >
      <motion.span aria-hidden variants={drawX} className="col-span-full h-px origin-left bg-primary" />
      <p className="label col-span-full text-secondary desktop:col-span-3">
        <span className="text-primary">{index}</span> / {label}
      </p>
      <h2 id={id} className="col-span-full overflow-clip pb-[0.12em] font-display text-h2 font-bold text-balance desktop:col-span-9">
        {typeof title === 'string' ? (
          <motion.span variants={maskUp} className="block">
            {title}
          </motion.span>
        ) : (
          title
        )}
      </h2>
    </motion.header>
  );
}
