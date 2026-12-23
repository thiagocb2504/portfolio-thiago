import { languageTag, type Locale } from '@/i18n/locale';

/** De "2026-10" para "out 2026" ou "Oct 2026". */
export function formatMonth(date: string, locale: Locale): string {
  const [year = 0, month = 1] = date.split('-').map(Number);
  const name = new Intl.DateTimeFormat(languageTag[locale], { month: 'short' }).format(new Date(year, month - 1, 1));
  return `${name.replace('.', '')} ${year}`;
}
