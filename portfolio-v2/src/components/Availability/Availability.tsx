import { useContent } from '@/i18n/useContent';

/** Indicador de disponibilidade. Some se `personal.availability` for `null`. */
export function Availability({ className = '' }: { className?: string }) {
  const { personal } = useContent();
  if (!personal.availability) return null;
  const { status, label } = personal.availability;
  return (
    <p className={`label items-center gap-2.5 whitespace-nowrap ${className}`}>
      {status === 'on' && <span aria-hidden className="status-dot" />}
      {label}
    </p>
  );
}
