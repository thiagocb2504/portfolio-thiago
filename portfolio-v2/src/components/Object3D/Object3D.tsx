import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import type { Picture } from '@/data/projects';
import { startObject } from './engine';

interface Object3DProps {
  picture: Picture;
  /** Numa pilha de objetos, só o ativo se mexe; ao virar ativo, faz o gesto. */
  active?: boolean;
  /** Miniatura: folha menor e só o gesto, sem seguir o mouse. */
  mini?: boolean;
  eager?: boolean;
  alt?: string;
  className?: string;
}

/** Objeto 3D já renderizado (sem WebGL). Faz um gesto ao aparecer e quando o mouse entra ou o dedo toca;
    no resto do tempo se vira para o mouse ou, no toque, gira conforme a rolagem.
    Com movimento reduzido fica só a imagem, e as folhas de quadros nem baixam. */
export function Object3D({ picture, active = true, mini = false, eager = false, alt = picture.alt, className = '' }: Object3DProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();
  const { frames } = picture;

  useEffect(() => {
    if (!canvas.current || !frames || reducedMotion || !active) return;
    return startObject(canvas.current, mini ? { action: frames.mini } : frames);
  }, [frames, reducedMotion, active, mini]);

  return (
    <div className={`relative overflow-clip ${className}`}>
      <img
        src={picture.src}
        width={picture.width}
        height={picture.height}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="size-full object-cover"
      />
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full object-cover" />
    </div>
  );
}
