export const locales = ['pt', 'en'] as const;
export type Locale = (typeof locales)[number];

/** Código para `lang`, datas e listas. */
export const languageTag: Record<Locale, string> = { pt: 'pt-BR', en: 'en' };

type Leaf = string | ((...args: never[]) => unknown);

/** O mesmo formato de `T`, em que qualquer texto pode vir como `{ pt, en }`. */
export type Source<T> = T extends Leaf ? T | Record<Locale, T> : T extends object ? { [K in keyof T]: Source<T[K]> } : T;

function pick(value: unknown, locale: Locale): unknown {
  if (Array.isArray(value)) return value.map((item) => pick(item, locale));
  if (value === null || typeof value !== 'object') return value;
  if ('pt' in value && 'en' in value) return value[locale];
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, pick(item, locale)]));
}

/** Separa os dados nas duas línguas. O texto sem tradução (nomes, tecnologias) vale para ambas. */
export function both<T>(source: Source<T>): Record<Locale, T> {
  return { pt: pick(source, 'pt') as T, en: pick(source, 'en') as T };
}

/* ---- endereços: português na raiz, inglês em /en/ ---- */

const projectsFolder: Record<Locale, string> = { pt: 'projetos', en: 'projects' };

export const localeOf = (pathname: string): Locale => (/^\/en(\/|$)/.test(pathname) ? 'en' : 'pt');
export const homePath = (locale: Locale) => (locale === 'en' ? '/en/' : '/');
export const projectPath = (locale: Locale, slug: string) => `${homePath(locale)}${projectsFolder[locale]}/${slug}`;
export const isHome = (pathname: string) => /^\/(en\/?)?$/.test(pathname);
export const isProject = (pathname: string) => /^\/(projetos|en\/projects)\//.test(pathname);

/** O endereço da mesma página na outra língua. */
export function pathIn(locale: Locale, pathname: string): string {
  const from = localeOf(pathname);
  const [folder, ...rest] = pathname.slice(homePath(from).length).split('/');
  if (folder === projectsFolder[from] && rest[0]) return projectPath(locale, rest.join('/'));
  return homePath(locale) + [folder, ...rest].join('/');
}
