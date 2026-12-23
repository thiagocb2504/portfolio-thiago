import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { CoverVideo } from '@/components/CoverVideo/CoverVideo';
import { Object3D } from '@/components/Object3D/Object3D';
import type { Picture } from '@/data/projects';

interface LineRevealProps {
  picture: Picture;
  sizes: string;
  /** Imagem do topo da página: já chega aberta, sem depender da rolagem. */
  eager?: boolean;
  className?: string;
}

/** Imagem que se abre em linhas conforme sobe na tela. Capas com vídeo e renders 3D, além disso, se mexem. */
export function LineReveal({ picture, sizes, eager = false, className = '' }: LineRevealProps) {
  const root = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: root, offset: ['start end', 'start 0.45'] });
  const gap = useTransform(scrollYProgress, [0.1, 0.95], [4.1, 0]);
  const lineEnd = useTransform(gap, (value) => 9 - value);
  const lines = useMotionTemplate`repeating-linear-gradient(to bottom, transparent 0 ${gap}px, #000 ${gap}px ${lineEnd}px, transparent ${lineEnd}px 9px)`;
  // aberta de vez, a máscara sai: não custa mais nada para desenhar
  const mask = useTransform(() => (gap.get() > 0.02 ? lines.get() : 'none'));
  const style = eager || reducedMotion ? undefined : { maskImage: mask, WebkitMaskImage: mask };

  return (
    <motion.div ref={root} style={style} className={`relative overflow-clip ${className}`}>
      {picture.frames ? (
        <Object3D picture={picture} eager={eager} className="fade-sides" />
      ) : (
        <img
          src={picture.src}
          srcSet={picture.srcSet}
          sizes={sizes}
          width={picture.width}
          height={picture.height}
          alt={picture.alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="h-auto w-full"
        />
      )}
      {picture.video && !reducedMotion && <CoverVideo src={picture.video} />}
    </motion.div>
  );
}
