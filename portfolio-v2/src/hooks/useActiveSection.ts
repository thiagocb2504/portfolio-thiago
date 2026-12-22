import { useEffect, useState } from 'react';

/** Id da seção que ocupa o meio da tela. Com `enabled` falso, para de observar. */
export function useActiveSection(ids: string[], enabled: boolean): string {
  const [active, setActive] = useState(ids[0] ?? '');
  const key = ids.join(' ');

  useEffect(() => {
    if (!enabled) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      // com a raiz explícita, a margem também vale quando o site está dentro de um iframe
      { root: document, rootMargin: '-50% 0px -50% 0px' },
    );
    key.split(' ').forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [key, enabled]);

  return active;
}
