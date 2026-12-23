import { motion } from 'motion/react';
import { Fragment } from 'react';
import { maskUp } from '@/animations/variants';

const words = { hidden: {}, visible: { transition: { staggerChildren: 0.055 } } };

/** Cada palavra sobe de trás da própria máscara. A margem negativa devolve o espaço que a máscara dá aos acentos e às descidas. */
export function MaskedWords({ text }: { text: string }) {
  return (
    <motion.span variants={words} className="block">
      {text.split(' ').map((word, i) => (
        <Fragment key={i}>
          <span className="-my-[0.14em] inline-block overflow-clip py-[0.14em] align-top">
            <motion.span variants={maskUp} className="inline-block">
              {word}
            </motion.span>
          </span>{' '}
        </Fragment>
      ))}
    </motion.span>
  );
}
