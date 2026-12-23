import { motion, type HTMLMotionProps } from 'motion/react';
import { drawX, rise, stagger } from '@/animations/variants';

/** Aparece uma vez, quando o próprio elemento passa um pouco da borda de baixo da tela. */
export const onEnter = {
  initial: 'hidden',
  whileInView: 'visible',
  viewport: { once: true, margin: '0px 0px -12% 0px' },
} as const;

/** Bloco que sobe ao entrar na tela. Cada um tem a sua vez: a página se monta conforme a rolagem. */
export function Reveal(props: HTMLMotionProps<'div'>) {
  return <motion.div variants={rise} {...onEnter} {...props} />;
}

/** Solta em sequência os filhos que têm `variants`. */
export function RevealGroup(props: HTMLMotionProps<'div'>) {
  return <motion.div variants={stagger} {...onEnter} {...props} />;
}

/** Linha divisória que se desenha da esquerda para a direita. O pai precisa ser `relative` e ter `variants`. */
export function Rule({ className = 'bg-border' }: { className?: string }) {
  return <motion.span aria-hidden variants={drawX} className={`absolute inset-x-0 top-0 h-px origin-left ${className}`} />;
}
