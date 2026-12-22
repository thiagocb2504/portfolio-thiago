import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { useContent } from '@/i18n/useContent';
import small from '@/assets/retrato-480.webp';
import large from '@/assets/retrato-824.webp';

/** A mesma foto do Hero, em dois tempos: as linhas engrossam até a imagem fechar em preto e branco;
    continuando a rolar, ela volta às cores originais. Rolar para cima desfaz. */
export function Portrait({ className = '' }: { className?: string }) {
  const { ui } = useContent();
  // a coluna fica parada e só a foto é sticky: medir a foto daria um progresso errado
  const column = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: column, offset: ['start 0.95', 'end 0.6'] });
  const gap = useTransform(scrollYProgress, [0, 0.45], [4, 0]);
  const lineEnd = useTransform(gap, (value) => 9 - value);
  const mask = useMotionTemplate`repeating-linear-gradient(to bottom, transparent 0 ${gap}px, #000 ${gap}px ${lineEnd}px, transparent ${lineEnd}px 9px)`;
  const gray = useTransform(scrollYProgress, [0.48, 0.88], [1, 0]);
  const contrast = useTransform(gray, [0, 1], [1, 1.18]);
  const filter = useMotionTemplate`grayscale(${gray}) contrast(${contrast})`;
  return (
    <div ref={column} className={className}>
      <motion.img
        src={large}
        srcSet={`${small} 480w, ${large} 824w`}
        sizes="(min-width: 64rem) 40vw, 92vw"
        width={824}
        height={1030}
        loading="lazy"
        decoding="async"
        alt={ui.about.portrait}
        style={reducedMotion ? undefined : { maskImage: mask, WebkitMaskImage: mask, filter }}
        className="h-auto w-full desktop:sticky desktop:top-[calc(var(--header-height)+32px)]"
      />
    </div>
  );
}
