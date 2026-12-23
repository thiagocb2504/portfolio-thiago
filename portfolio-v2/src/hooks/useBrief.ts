import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';

/** O resumo tem endereço próprio (`/#resumo`): dá para mandar o link, e o Voltar do navegador fecha. */
export const BRIEF_HASH = '#resumo';

export function useBrief() {
  const { hash, pathname, state } = useLocation();
  const navigate = useNavigate();
  const fromPage = Boolean((state as { brief?: boolean } | null)?.brief);
  const close = useCallback(() => {
    // aberto por um botão daqui, volta; aberto pelo link, só tira o #resumo do endereço
    if (fromPage) void navigate(-1);
    else void navigate(pathname, { replace: true });
  }, [fromPage, navigate, pathname]);
  return { open: hash === BRIEF_HASH, close };
}
