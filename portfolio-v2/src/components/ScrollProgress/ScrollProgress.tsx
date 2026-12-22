import { motion, useScroll } from 'motion/react';

/** Fio verde na base do cabeçalho com o quanto da página já foi lido. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.span
      aria-hidden
      style={{ scaleX: scrollYProgress }}
      className="absolute inset-x-0 -bottom-px h-px origin-left bg-accent"
    />
  );
}
