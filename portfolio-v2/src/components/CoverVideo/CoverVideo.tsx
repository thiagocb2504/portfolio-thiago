import { useEffect, useRef, useState } from 'react';

const canHover = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** Vídeo mudo sobre a capa. Com mouse, toca enquanto ele está em cima; no toque, toca uma vez quando a capa
    chega ao meio da tela. O arquivo só baixa nessa hora, e some quem pediu economia de dados. */
export function CoverVideo({ src }: { src: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = video.current;
    const host = element?.parentElement;
    if (!element || !host) return;
    const start = () => {
      element.currentTime = 0;
      // o navegador pode recusar (modo de pouca energia): a capa continua no lugar
      element.play().catch(() => setVisible(false));
    };
    const stop = () => {
      setVisible(false);
      element.pause();
    };
    if (canHover()) {
      element.loop = true;
      host.addEventListener('pointerenter', start);
      host.addEventListener('pointerleave', stop);
      return () => {
        host.removeEventListener('pointerenter', start);
        host.removeEventListener('pointerleave', stop);
      };
    }
    if (savesData()) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) start();
        else stop();
      },
      { root: document, rootMargin: '-30% 0px -30% 0px', threshold: 0.5 },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={video}
      src={src}
      muted
      playsInline
      preload="none"
      tabIndex={-1}
      aria-hidden
      onPlaying={() => setVisible(true)}
      onEnded={() => setVisible(false)}
      className={`absolute inset-0 size-full object-cover transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}
