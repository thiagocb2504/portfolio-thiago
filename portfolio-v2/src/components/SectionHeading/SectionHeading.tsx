import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { drawX, stagger } from '@/animations/variants';
import { MaskedWords } from '@/components/MaskedWords/MaskedWords';
import { onEnter } from '@/components/Reveal/Reveal';

interface SectionHeadingProps {
  index: string;
  /** Rótulo técnico, em inglês. */
  label: string;
  /** Texto simples sobe palavra por palavra. Um elemento cuida da própria entrada. */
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
      {...onEnter}
    >
      <motion.span aria-hidden variants={drawX} className="col-span-full h-px origin-left bg-primary" />
      <p className="label col-span-full text-secondary desktop:col-span-3">
        <span className="text-primary">{index}</span> / {label}
      </p>
      <h2 id={id} className="col-span-full font-display text-h2 font-bold text-balance desktop:col-span-9">
        {typeof title === 'string' ? <MaskedWords text={title} /> : title}
      </h2>
    </motion.header>
  );
}
