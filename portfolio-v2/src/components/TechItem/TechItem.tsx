import type { ReactNode } from 'react';

interface TechItemProps {
  /** Identifica a ponta do fio no diagrama. */
  node: string;
  selected: boolean;
  /** Ligado ao item escolhido do outro lado. */
  linked: boolean;
  align?: 'start' | 'end';
  meta?: string;
  onPreview: () => void;
  onSelect: () => void;
  className?: string;
  children: ReactNode;
}

/** Uma ponta do diagrama: tecnologia (à esquerda) ou lugar onde ela foi usada (à direita). */
export function TechItem({ node, selected, linked, align = 'start', meta, onPreview, onSelect, className = '', children }: TechItemProps) {
  const pin = (
    <span
      aria-hidden
      data-pin={node}
      className={`size-[7px] flex-none transition-colors duration-200 ${selected || linked ? 'bg-accent' : 'bg-muted'}`}
    />
  );
  return (
    <button
      type="button"
      aria-pressed={selected}
      onPointerEnter={(event) => event.pointerType === 'mouse' && onPreview()}
      onFocus={onPreview}
      onClick={onSelect}
      className={`flex min-h-11 w-full cursor-pointer items-center gap-4 text-left transition-colors duration-200 ${selected ? 'text-accent' : linked ? 'text-primary' : 'text-secondary hover:text-primary'} ${className}`}
    >
      {align === 'end' && pin}
      <span className="flex-1">{children}</span>
      {meta && <span className="label text-secondary">{meta}</span>}
      {align === 'start' && pin}
    </button>
  );
}
