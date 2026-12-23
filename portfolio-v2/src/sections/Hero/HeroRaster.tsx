import { useEffect, useImperativeHandle, useRef, type Ref, type RefObject } from 'react';
import mapUrl from '@/assets/retrato-mapa.webp';
import { useContent } from '@/i18n/useContent';
import { loadLightMap, Raster, type Placement, type Point } from './raster';

/** Valores que a abertura anima (GSAP) e que a tela desenha. */
export interface RasterStage {
  progress: number;
  lens: number;
}

export interface HeroRasterHandle {
  stage: RasterStage;
  ready: Promise<void>;
  render: () => void;
}

interface HeroRasterProps {
  ref: Ref<HeroRasterHandle>;
  area: RefObject<HTMLElement | null>;
  reducedMotion: boolean;
}

function placementFor(width: number, height: number): Placement {
  if (width >= 1024) {
    return { scale: 1.06, faceX: 0.755, top: -0.015, pitch: [9, 3], lensRadius: Math.min(220, height * 0.2, width * 0.132), fade: [0.3, 0.62] };
  }
  if (width >= 768) return { scale: 0.74, faceX: 0.62, top: 0.02, pitch: [8, 3], lensRadius: 150, fade: null };
  return { scale: 0.62, faceX: 0.58, top: 0.03, pitch: [6, 2.5], lensRadius: 98, fade: null };
}

/** Retrato em retícula com lente, mira e leitura de coordenadas. O laço de desenho para quando a lente para. */
export function HeroRaster({ ref, area, reducedMotion }: HeroRasterProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const readX = useRef<HTMLSpanElement>(null);
  const readY = useRef<HTMLSpanElement>(null);
  const stage = useRef<RasterStage>({ progress: reducedMotion ? 1 : 0, lens: reducedMotion ? 1 : 0 });
  const render = useRef(() => {});
  const settle = useRef<{ promise: Promise<void>; resolve: () => void }>(null);
  if (!settle.current) {
    let resolve = () => {};
    settle.current = { promise: new Promise<void>((done) => (resolve = done)), resolve: () => resolve() };
  }

  useImperativeHandle(ref, () => ({
    stage: stage.current,
    ready: settle.current!.promise,
    render: () => render.current(),
  }));

  // useEffect, e não useLayoutEffect: a referência da seção (pai) só existe depois dos efeitos de layout dos filhos
  useEffect(() => {
    const element = canvas.current;
    const host = area.current;
    if (!element || !host) return;

    let raster: Raster | null = null;
    let disposed = false;
    let frame = 0;
    let hovering = false;
    const lens: Point = { x: 0, y: 0 };
    const target: Point = { x: 0, y: 0 };

    const paint = () => {
      const { progress, lens: opening } = stage.current;
      raster?.draw(progress, opening, lens);
      if (readX.current) {
        readX.current.style.transform = `translateX(${lens.x}px)`;
        readX.current.style.opacity = String(opening);
        readX.current.textContent = `x ${String(Math.round(lens.x)).padStart(4, '0')}`;
      }
      if (readY.current) {
        readY.current.style.transform = `translateY(${lens.y}px)`;
        readY.current.style.opacity = String(opening);
        readY.current.textContent = `y ${String(Math.round(lens.y)).padStart(4, '0')}`;
      }
    };
    render.current = paint;

    const follow = () => {
      const dx = target.x - lens.x;
      const dy = target.y - lens.y;
      const done = reducedMotion || Math.hypot(dx, dy) < 0.3;
      lens.x = done ? target.x : lens.x + dx * 0.16;
      lens.y = done ? target.y : lens.y + dy * 0.16;
      paint();
      frame = done ? 0 : requestAnimationFrame(follow);
    };
    const aim = (point: Point) => {
      Object.assign(target, point);
      if (!frame) frame = requestAnimationFrame(follow);
    };
    const onMove = (event: PointerEvent) => {
      const box = host.getBoundingClientRect();
      hovering = true;
      aim({ x: event.clientX - box.left, y: event.clientY - box.top });
    };
    const onLeave = (event: PointerEvent) => {
      // no toque, a lente fica onde o dedo deixou
      if (event.pointerType !== 'mouse' || !raster) return;
      hovering = false;
      aim(raster.rest);
    };

    let size = '';
    const measure = () => {
      if (!raster) return;
      const { clientWidth, clientHeight } = host;
      // o observador avisa também na chegada, e montar a retícula é o trabalho mais caro da abertura
      if (size === `${clientWidth}x${clientHeight}`) return;
      size = `${clientWidth}x${clientHeight}`;
      const placement = placementFor(clientWidth, clientHeight);
      raster.resize(clientWidth, clientHeight, placement);
      if (!hovering) {
        Object.assign(target, raster.rest);
        Object.assign(lens, raster.rest);
      }
      paint();
    };
    const observer = new ResizeObserver(measure);

    loadLightMap(mapUrl)
      .then((map) => {
        if (disposed) return;
        const styles = getComputedStyle(element);
        raster = new Raster(element, map, {
          line: styles.color,
          lens: styles.getPropertyValue('--color-primary'),
          accent: styles.getPropertyValue('--color-accent'),
          background: styles.getPropertyValue('--color-background'),
        });
        observer.observe(host);
        measure();
        host.addEventListener('pointermove', onMove, { passive: true });
        host.addEventListener('pointerdown', onMove, { passive: true });
        host.addEventListener('pointerleave', onLeave);
      })
      .catch(() => {
        // sem o retrato, o Hero continua completo: título, grid e textos não dependem dele
      })
      .finally(() => settle.current?.resolve());

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerdown', onMove);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, [area, reducedMotion]);

  const { ui } = useContent();
  return (
    <div className="pointer-events-none absolute inset-0 overflow-clip">
      <canvas
        ref={canvas}
        role="img"
        aria-label={ui.hero.portrait}
        className="absolute inset-0 size-full text-(--color-raster)"
      />
      <div aria-hidden>
        <span ref={readX} className="label absolute top-[calc(var(--header-height)+8px)] left-2 bg-background px-1.5 py-0.5 text-accent opacity-0" />
        <span ref={readY} className="label absolute top-1.5 right-2 bg-background px-1.5 py-0.5 text-accent opacity-0" />
      </div>
    </div>
  );
}
