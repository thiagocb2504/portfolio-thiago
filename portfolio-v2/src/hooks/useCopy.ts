import { useEffect, useState } from 'react';

/** Copia um texto e avisa por 2 segundos se deu certo. */
export function useCopy(): { status: 'idle' | 'copied' | 'failed'; copy: (text: string) => void } {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  useEffect(() => {
    if (status === 'idle') return;
    const timer = setTimeout(() => setStatus('idle'), 2000);
    return () => clearTimeout(timer);
  }, [status]);
  const copy = (text: string) => {
    // fora de https o navegador não oferece a área de transferência
    (navigator.clipboard?.writeText(text) ?? Promise.reject(new Error('indisponível'))).then(
      () => setStatus('copied'),
      () => setStatus('failed'),
    );
  };
  return { status, copy };
}
