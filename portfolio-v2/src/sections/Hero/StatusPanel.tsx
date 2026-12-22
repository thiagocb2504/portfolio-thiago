import { useClock } from '@/hooks/useClock';
import { useContent } from '@/i18n/useContent';

/** Painel de estado: só dados reais. A disponibilidade fica no cabeçalho. */
export function StatusPanel({ className = '' }: { className?: string }) {
  const { personal, ui } = useContent();
  const time = useClock(personal.location.timeZone);
  const { city, coordinates } = personal.location;
  const rows: [string, string][] = [
    [ui.hero.place, city],
    ['Coord.', coordinates.join(' ')],
    [ui.hero.time, `${time} BRT`],
  ];
  return (
    <dl className={`label border border-border bg-background ${className}`}>
      {rows.map(([term, value]) => (
        <div key={term} className="grid grid-cols-[4.5rem_1fr] border-b border-border px-3 py-2 last:border-b-0">
          <dt className="text-secondary">{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
