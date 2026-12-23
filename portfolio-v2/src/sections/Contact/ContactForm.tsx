import { ArrowUpRight, LoaderCircle } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Reveal } from '@/components/Reveal/Reveal';
import { useCopy } from '@/hooks/useCopy';
import { useContent } from '@/i18n/useContent';
import { asText, MESSAGE_LIMIT, opensMailApp, submitContact, validate, type ContactErrors, type ContactMessage } from '@/lib/contact';
import { Field } from './Field';

type Status = 'idle' | 'sending' | 'done' | 'failed';

const empty: ContactMessage = { name: '', email: '', subject: '', message: '' };

export function ContactForm() {
  const { personal, ui } = useContent();
  const text = ui.contact;
  const [data, setData] = useState(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const { status: copyStatus, copy } = useCopy();

  const onChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...data, [event.target.name]: event.target.value };
    setData(next);
    // um erro já mostrado some assim que o campo fica certo
    if (Object.keys(errors).length) {
      const pending = validate(next);
      setErrors(Object.fromEntries(Object.entries(pending).filter(([key]) => key in errors)));
    }
    if (status !== 'sending') setStatus('idle');
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending') return;
    const form = event.currentTarget;
    const found = validate(data);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
      return;
    }
    setStatus('sending');
    try {
      await submitContact(data, personal.email);
      setStatus('done');
      // no modo e-mail o texto fica: se o aplicativo não abrir, a pessoa não perde nada
      if (!opensMailApp) setData(empty);
    } catch {
      setStatus('failed');
    }
  };

  const field = (name: keyof ContactMessage) => {
    const error = errors[name];
    return { name, label: text[name], value: data[name], error: error && text.errors[error], onChange, required: true };
  };
  const copyMessage = (
    <button type="button" onClick={() => copy(`${data.subject.trim()}\n\n${asText(data)}`)} className="link-line cursor-pointer">
      {text.copyMessage[copyStatus]}
    </button>
  );

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-x-(--grid-gap) gap-y-9 tablet:grid-cols-2">
      <Field {...field('name')} autoComplete="name" />
      <Field {...field('email')} type="email" inputMode="email" autoComplete="email" />
      <Field {...field('subject')} className="tablet:col-span-2" />
      <Field
        {...field('message')}
        multiline
        maxLength={MESSAGE_LIMIT}
        className="tablet:col-span-2"
        aside={
          <span className="label text-secondary">
            {data.message.length}/{MESSAGE_LIMIT}
          </span>
        }
      />
      <Reveal className="tablet:col-span-2">
        <button
          type="submit"
          aria-disabled={status === 'sending'}
          className="group relative isolate flex min-h-16 w-full cursor-pointer items-center justify-between overflow-clip bg-accent px-6 text-lg font-medium text-background tablet:w-auto tablet:min-w-80"
        >
          <span
            aria-hidden
            className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-primary transition-transform duration-300 ease-swiss group-hover:scale-y-100 group-focus-visible:scale-y-100"
          />
          {status === 'sending' ? text.sending : opensMailApp ? text.openMail : text.send}
          {status === 'sending' ? (
            <LoaderCircle aria-hidden className="size-5 animate-spin" strokeWidth={1.75} />
          ) : (
            <ArrowUpRight aria-hidden className="size-5 transition-transform duration-300 ease-swiss group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.75} />
          )}
        </button>
        <div role="status" className="mt-5 min-h-12 max-w-[56ch] text-secondary">
          {status === 'idle' && opensMailApp && <p>{text.mailHint}</p>}
          {status === 'done' && opensMailApp && (
            <p className="text-primary">
              {text.mailOpened.before}
              {copyMessage}
              {text.mailOpened.after}
              {personal.email}.
            </p>
          )}
          {status === 'done' && !opensMailApp && <p className="text-primary">{text.sent}</p>}
          {status === 'failed' && (
            <p className="text-primary">
              {text.failed.before}
              {copyMessage}
              {text.failed.after}
              {personal.email}.
            </p>
          )}
        </div>
      </Reveal>
    </form>
  );
}
