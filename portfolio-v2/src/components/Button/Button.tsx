import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';

interface ButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Endereço externo, arquivo ou e-mail. */
  href?: string;
  /** Página do próprio site. */
  to?: string;
  variant?: 'primary' | 'outline';
  /** Para onde a ação leva: fora do site, outra página ou mais abaixo nesta. */
  arrow?: keyof typeof arrows;
  children: ReactNode;
}

// no hover, a seta sai na direção em que aponta e a cópia entra pelo lado oposto
const arrows = {
  out: { Icon: ArrowUpRight, leave: 'group-hover:translate-x-full group-hover:-translate-y-full', wait: '-translate-x-full translate-y-full' },
  next: { Icon: ArrowRight, leave: 'group-hover:translate-x-full', wait: '-translate-x-full' },
  down: { Icon: ArrowDown, leave: 'group-hover:translate-y-full', wait: '-translate-y-full' },
};

const variants = {
  primary: 'border-accent bg-accent text-background',
  outline: 'border-border bg-background text-primary hover:text-background focus-visible:text-background',
};

/** Link com cara de botão. No hover, uma lâmina clara sobe e o ícone troca de lugar com a própria cópia. */
export function Button({ variant = 'primary', arrow, to, children, className = '', ...rest }: ButtonProps) {
  const head = arrow && arrows[arrow];
  const style = `group relative isolate inline-flex min-h-12 items-center justify-between gap-6 overflow-clip border px-5 font-sans text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-300 ease-swiss ${variants[variant]} ${className}`;
  const content = (
    <>
      <span
        aria-hidden
        className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-primary transition-transform duration-300 ease-swiss group-hover:scale-y-100 group-focus-visible:scale-y-100"
      />
      {children}
      {head && (
        <span aria-hidden className="relative size-4 overflow-clip">
          <head.Icon className={`size-4 transition-transform duration-300 ease-swiss ${head.leave}`} strokeWidth={1.75} />
          <head.Icon className={`absolute inset-0 size-4 transition-transform duration-300 ease-swiss group-hover:translate-0 ${head.wait}`} strokeWidth={1.75} />
        </span>
      )}
    </>
  );
  if (to) {
    return (
      <Link to={to} className={style} {...rest}>
        {content}
      </Link>
    );
  }
  return (
    <a className={style} {...rest}>
      {content}
    </a>
  );
}
