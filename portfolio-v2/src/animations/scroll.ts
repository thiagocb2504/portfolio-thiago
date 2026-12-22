import Lenis from 'lenis';

let lenis: Lenis | null = null;

/** Liga a rolagem suave. Devolve a função que desliga. */
export function startSmoothScroll(): () => void {
  lenis = new Lenis({ autoRaf: true, lerp: 0.12 });
  return () => {
    lenis?.destroy();
    lenis = null;
  };
}

export function lockScroll(locked: boolean): void {
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

/** Vai até uma seção, com ou sem Lenis, e leva o foco junto para quem usa teclado. */
export function scrollToSection(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  // o menu aberto deixa a página inerte até terminar de fechar; o foco precisa entrar já
  target.closest('[inert]')?.removeAttribute('inert');
  // e a rolagem travada: destravar no meio do caminho interromperia o deslocamento
  lockScroll(false);
  // depois de trocar de página, o Lenis ainda guarda a altura da anterior
  lenis?.resize();
  if (lenis) lenis.scrollTo(target, { force: true });
  else target.scrollIntoView();
  target.focus({ preventScroll: true });
  history.replaceState(history.state, '', `#${id}`);
}

/** Salta para uma altura, sem animação. Usado na troca de página. */
export function jumpTo(top: number): void {
  lenis?.resize();
  if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top, behavior: 'instant' });
}
