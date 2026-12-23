import { useLayoutEffect } from 'react';
import { lockScroll } from '@/animations/scroll';

/** Enquanto um painel de tela cheia está aberto: trava a rolagem, tira o resto da página do teclado e do leitor
    de tela e fecha com Esc. `behind` diz o que fica atrás do painel. Com `open` falso, solta tudo na hora, sem
    esperar a animação de saída: a página que entra no lugar pode querer o foco. */
export function useOverlay(behind: string, open: boolean, onClose: () => void): void {
  useLayoutEffect(() => {
    if (!open) return;
    const page = document.querySelectorAll(behind);
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    lockScroll(true);
    page.forEach((part) => part.setAttribute('inert', ''));
    addEventListener('keydown', onKey);
    return () => {
      lockScroll(false);
      page.forEach((part) => part.removeAttribute('inert'));
      removeEventListener('keydown', onKey);
    };
  }, [behind, open, onClose]);
}
