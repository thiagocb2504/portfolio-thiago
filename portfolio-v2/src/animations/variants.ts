import type { Variants } from 'motion/react';
import { enter } from './transitions';

/** Pai que solta os filhos em sequência. */
export const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

/** Texto que sobe de trás de uma máscara. O elemento em volta precisa de overflow-clip. */
export const maskUp: Variants = {
  hidden: { y: '110%' },
  visible: { y: 0, transition: enter },
};

export const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: enter },
};

export const drawX: Variants = {
  hidden: { scaleX: 0 },
  visible: { scaleX: 1, transition: { ...enter, duration: 1.1 } },
};
