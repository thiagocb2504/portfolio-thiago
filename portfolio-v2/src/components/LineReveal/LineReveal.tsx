import { useInView } from 'motion/react';
import { useRef } from 'react';
import { Object3D } from '@/components/Object3D/Object3D';
import type { Picture } from '@/data/projects';

interface LineRevealProps {
  picture: Picture;
  sizes: string;
  eager?: boolean;
  className?: string;
}

/** Imagem que se abre em linhas quando entra na tela. Um render 3D, além disso, se mexe. */
export function LineReveal({ picture, sizes, eager = false, className = '' }: LineRevealProps) {
  const root = useRef<HTMLDivElement>(null);
  const open = useInView(root, { once: true, amount: 0.2 });
  if (picture.frames) {
    return (
      <div ref={root} data-open={open} className={`line-reveal overflow-clip ${className}`}>
        <Object3D picture={picture} eager={eager} className="fade-sides" />
      </div>
    );
  }
  return (
    <div ref={root} data-open={open} className={`line-reveal overflow-clip ${className}`}>
      <img
        src={picture.src}
        srcSet={picture.srcSet}
        sizes={sizes}
        width={picture.width}
        height={picture.height}
        alt={picture.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="h-auto w-full transition-transform duration-700 ease-swiss group-hover:scale-[1.025]"
      />
    </div>
  );
}
