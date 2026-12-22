import type { InterfaceText } from '@/data/interface';

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

/** Qual dos avisos de `ui.contact.errors` cada campo mostra. */
export type ContactErrors = Partial<Record<keyof ContactMessage, keyof InterfaceText['contact']['errors']>>;

/** Limite para a mensagem caber num link de e-mail em qualquer aplicativo. */
export const MESSAGE_LIMIT = 1200;

const endpoint: string = import.meta.env.VITE_CONTACT_ENDPOINT ?? '';

/** Sem endereço de envio, quem manda a mensagem é o aplicativo de e-mail do visitante. */
export const opensMailApp = endpoint === '';

export function validate(data: ContactMessage): ContactErrors {
  const errors: ContactErrors = {};
  if (!data.name.trim()) errors.name = 'name';
  if (!data.email.trim()) errors.email = 'email';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email.trim())) errors.email = 'emailFormat';
  if (!data.subject.trim()) errors.subject = 'subject';
  if (data.message.trim().length < 10) errors.message = 'message';
  return errors;
}

export const asText = (data: ContactMessage) => `${data.message.trim()}\n\n${data.name.trim()}\n${data.email.trim()}`;

/** Envia ao endereço configurado ou abre o aplicativo de e-mail. Rejeita se o envio falhar. */
export async function submitContact(data: ContactMessage, address: string): Promise<void> {
  if (opensMailApp) {
    const link = document.createElement('a');
    link.href = `mailto:${address}?subject=${encodeURIComponent(data.subject.trim())}&body=${encodeURIComponent(asText(data).replaceAll('\n', '\r\n'))}`;
    link.click();
    return;
  }
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`O envio respondeu ${response.status}`);
}
