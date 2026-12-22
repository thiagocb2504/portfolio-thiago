import { useEffect, useState } from 'react';

/** Hora e minuto num fuso. Só atualiza na virada do minuto. */
export function useClock(timeZone: string): string {
  const read = () =>
    new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone }).format();
  const [time, setTime] = useState(read);

  useEffect(() => {
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        setTime(read());
        schedule();
      }, 60_000 - (Date.now() % 60_000) + 20);
    };
    setTime(read());
    schedule();
    return () => clearTimeout(timer);
  }, [timeZone]);

  return time;
}
