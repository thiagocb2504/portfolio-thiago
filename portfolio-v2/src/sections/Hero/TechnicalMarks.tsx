/** Régua de medida na lateral do Hero, de 10 em 10 px. */
export function Ruler() {
  return (
    <svg aria-hidden data-hero="mark" className="pointer-events-none absolute inset-y-0 left-0 hidden h-full w-4 text-muted desktop:block">
      <defs>
        <pattern id="ruler" width="16" height="50" patternUnits="userSpaceOnUse">
          <path d="M0 .5h12M0 10.5h5M0 20.5h5M0 30.5h5M0 40.5h5" stroke="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#ruler)" />
    </svg>
  );
}

/** Marcas de registro, a cada três colunas, sobre a linha que separa o retrato dos textos. */
export function RegistrationMarks() {
  return (
    <div aria-hidden className="shell pointer-events-none absolute inset-x-0 top-0 hidden desktop:block">
      <div className="relative">
        {[1, 4, 7, 10].map((column) => (
          <svg
            key={column}
            data-hero="mark"
            viewBox="0 0 15 15"
            className="absolute size-[15px] -translate-x-[7px] -translate-y-[8px] stroke-primary"
            style={{ left: `calc((100% + var(--grid-gap)) / 12 * ${column - 1})` }}
          >
            <path d="M7.5 0v15M0 7.5h15" />
          </svg>
        ))}
      </div>
    </div>
  );
}
