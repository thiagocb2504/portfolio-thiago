import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { snap } from '@/animations/transitions';

/** Etiqueta que acompanha o mouse e diz o que o clique faz, sobre elementos com `data-cursor`.
    O cursor do sistema continua visível. Não existe no toque nem com movimento reduzido. */
export function CustomCursor() {
  const [label, setLabel] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const { pathname } = useLocation();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const followX = useSpring(x, { stiffness: 700, damping: 50 });
  const followY = useSpring(y, { stiffness: 700, damping: 50 });

  useEffect(() => setLabel(null), [pathname]);

  useEffect(() => {
    if (reducedMotion || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let current: string | null = null;
    const onMove = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-cursor]') : null;
      const next = target?.dataset.cursor ?? null;
      x.set(event.clientX);
      y.set(event.clientY);
      if (next === current) return;
      if (next && !current) {
        // aparece já ao lado do mouse, sem atravessar a tela
        followX.jump(event.clientX);
        followY.jump(event.clientY);
      }
      current = next;
      setLabel(next);
    };
    const onLeave = () => {
      current = null;
      setLabel(null);
    };
    addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [reducedMotion, x, y, followX, followY]);

  return (
    <motion.div aria-hidden style={{ x: followX, y: followY }} className="pointer-events-none fixed top-0 left-0 z-[55]">
      <AnimatePresence>
        {label && (
          <motion.span
            key={label}
            initial={{ clipPath: 'inset(0% 100% 0% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 100% 0% 0%)' }}
            transition={snap}
            className="absolute top-4 left-4 bg-accent px-3 py-1.5 text-sm font-medium whitespace-nowrap text-background"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
