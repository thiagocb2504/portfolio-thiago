import { useLayoutEffect } from 'react';
import { Button } from '@/components/Button/Button';
import { useContent } from '@/i18n/useContent';

export function NotFound() {
  const { ui, home } = useContent();
  useLayoutEffect(() => {
    document.title = `${ui.notFound.title} | Thiago Brito`;
  }, [ui]);
  return (
    <section className="shell flex min-h-svh flex-col items-start justify-center gap-8 pt-(--header-height)">
      <h1 className="max-w-[14ch] font-display text-h1 font-bold">{ui.notFound.heading}</h1>
      <Button to={home} arrow="next">
        {ui.notFound.back}
      </Button>
    </section>
  );
}
