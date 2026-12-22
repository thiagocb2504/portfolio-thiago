import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useRef } from 'react';

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.42, 1]);
  return (
    <>
      <motion.span style={{ opacity }} className="whitespace-nowrap">
        {children}
      </motion.span>{' '}
    </>
  );
}

/** Frase que acende palavra por palavra conforme a leitura avança na tela. */
export function RevealText({ text }: { text: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: root, offset: ['start 0.85', 'end 0.5'] });
  const words = text.split(' ');
  return (
    <span ref={root} className="block">
      {reducedMotion
        ? text
        : words.map((word, i) => (
            <Word key={i} progress={scrollYProgress} range={[i / (words.length + 2), (i + 3) / (words.length + 2)]}>
              {word}
            </Word>
          ))}
    </span>
  );
}
