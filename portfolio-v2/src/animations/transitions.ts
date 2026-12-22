import type { Transition } from 'motion/react';

/** As mesmas curvas de tokens.css, para o Motion e para o GSAP. */
export const easeSwiss: [number, number, number, number] = [0.2, 0.8, 0.2, 1];
export const easePrecise: [number, number, number, number] = [0.65, 0, 0.35, 1];

export const enter: Transition = { duration: 0.8, ease: easeSwiss };
export const panel: Transition = { duration: 0.6, ease: easePrecise };
export const snap: Transition = { type: 'spring', stiffness: 520, damping: 42 };
