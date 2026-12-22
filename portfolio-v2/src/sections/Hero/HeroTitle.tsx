import { motion, type MotionValue } from 'motion/react';
import { useContent } from '@/i18n/useContent';

interface HeroTitleProps {
  /** Deslocamento lateral de cada linha conforme a página rola. */
  shift: [MotionValue<string>, MotionValue<string>];
}

/** Cada letra sobe de trás de uma máscara; quem anima é a linha do tempo em useHeroIntro. */
export function HeroTitle({ shift }: HeroTitleProps) {
  const { personal } = useContent();
  const lines = [personal.firstName, `${personal.lastName}.`];
  return (
    <h1
      aria-label={`${personal.firstName} ${personal.lastName}`}
      className="font-display text-(length:--hero-title) leading-[0.8] font-bold tracking-[-0.04em] uppercase"
    >
      {lines.map((line, row) => (
        <motion.span
          key={line}
          aria-hidden
          style={{ x: shift[row as 0 | 1] }}
          className={`flex w-max pt-[0.03em] pb-[0.05em] [clip-path:inset(0_-0.1em)] ${row ? 'ml-auto' : '-ml-[0.045em]'}`}
        >
          {[...line].map((letter, index) => (
            <span key={index} data-hero="letter" className={`block ${letter === '.' ? 'text-accent' : ''}`}>
              {letter}
            </span>
          ))}
        </motion.span>
      ))}
    </h1>
  );
}
