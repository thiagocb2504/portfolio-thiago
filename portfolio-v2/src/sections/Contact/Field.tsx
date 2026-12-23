import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { Reveal } from '@/components/Reveal/Reveal';

type NativeProps = InputHTMLAttributes<HTMLInputElement> & TextareaHTMLAttributes<HTMLTextAreaElement>;

interface FieldProps extends NativeProps {
  name: string;
  label: string;
  error?: string;
  multiline?: boolean;
  aside?: ReactNode;
}

/** Campo sobre uma linha só, com o rótulo sempre visível e o erro logo abaixo. */
export function Field({ name, label, error, multiline = false, aside, className = '', ...rest }: FieldProps) {
  const props = {
    id: `contato-${name}`,
    name,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `erro-${name}` : undefined,
    className: `block w-full border-b bg-transparent py-3 text-lg outline-none transition-colors duration-200 focus:border-accent ${error ? 'border-primary' : 'border-muted hover:border-secondary'}`,
    ...rest,
  };
  return (
    <Reveal className={className}>
      <div className="flex justify-between gap-4">
        <label htmlFor={props.id} className="text-sm text-secondary">
          {label}
        </label>
        {aside}
      </div>
      {multiline ? <textarea rows={5} {...props} className={`${props.className} resize-y`} /> : <input {...props} />}
      {error && (
        <p id={`erro-${name}`} className="mt-2 flex items-center gap-2.5 text-sm">
          <span aria-hidden className="size-[7px] flex-none bg-accent" />
          {error}
        </p>
      )}
    </Reveal>
  );
}
