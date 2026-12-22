import { motion } from 'motion/react';
import { useEffect, useState, type RefObject } from 'react';
import { easeSwiss } from '@/animations/transitions';

export interface Wire {
  from: string;
  to: string;
  active: boolean;
}

interface WiresProps {
  area: RefObject<HTMLElement | null>;
  wires: Wire[];
}

type Pins = Record<string, { x: number; y: number }>;

/** Reto, diagonal, reto: o mesmo desenho de um diagrama de circuito. */
function path(a: { x: number; y: number }, b: { x: number; y: number }): string {
  const run = Math.min(56, (b.x - a.x) * 0.16);
  return `M${a.x} ${a.y}H${a.x + run}L${b.x - run} ${b.y}H${b.x}`;
}

/** Fios entre as duas colunas, medidos a partir dos pinos que estão na tela. */
export function Wires({ area, wires }: WiresProps) {
  const [pins, setPins] = useState<Pins>({});

  // useEffect: a referência da área (pai) só existe depois dos efeitos de layout dos filhos
  useEffect(() => {
    const host = area.current;
    if (!host) return;
    const measure = () => {
      const box = host.getBoundingClientRect();
      const next: Pins = {};
      host.querySelectorAll<HTMLElement>('[data-pin]').forEach((pin) => {
        const { left, top, width, height } = pin.getBoundingClientRect();
        next[pin.dataset.pin!] = { x: Math.round(left - box.left + width / 2), y: Math.round(top - box.top + height / 2) + 0.5 };
      });
      setPins(next);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    void document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, [area]);

  const drawn = wires.flatMap((wire) => {
    const a = pins[wire.from];
    const b = pins[wire.to];
    return a && b ? [{ ...wire, key: `${wire.from}>${wire.to}`, d: path(a, b) }] : [];
  });

  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden size-full fill-none desktop:block">
      {drawn.map(({ key, d }, i) => (
        <motion.path
          key={key}
          d={d}
          className="stroke-primary/20"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: i * 0.012, ease: easeSwiss }}
        />
      ))}
      {drawn
        .filter((wire) => wire.active)
        .map(({ key, d }) => (
          <motion.path
            key={`on-${key}`}
            d={d}
            className="stroke-accent"
            strokeWidth={1.5}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, ease: easeSwiss }}
          />
        ))}
    </svg>
  );
}
