/** As colunas do grid, visíveis e discretas, atrás do conteúdo. */
export function GridBackground({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      <div className="shell h-full">
        <div className="grid-lines h-full opacity-45" />
      </div>
    </div>
  );
}
