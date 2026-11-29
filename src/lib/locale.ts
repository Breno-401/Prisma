import { translations } from './translations.ts';

export const localeTags = { pt: 'pt-BR', en: 'en-US', es: 'es-ES' } as const;
export type Locale = keyof typeof localeTags;
// The platform demo is Portuguese-only; the landing keeps its saved locale.
export function documentLocaleTag(locale: Locale, pathname: string) {
  return pathname === '/plataforma' || pathname.startsWith('/plataforma/') ? localeTags.pt : localeTags[locale];
}
export function isLocale(value: unknown): value is Locale { return value === 'pt' || value === 'en' || value === 'es'; }

export function translate(source: string, locale: Locale, values: Record<string, string | number> = {}) {
  const key = source.trim();
  if (!key) return source;
  const entry = translations[key];
  const translated = locale === 'pt' || !entry ? key : entry[locale === 'en' ? 0 : 1];
  const result = translated.replace(/\{(\w+)\}/g, (match, name) => String(values[name] ?? match));
  return (source.match(/^\s+/)?.[0] ?? '') + result + (source.match(/\s+$/)?.[0] ?? '');
}

// The product's examples stay in BRL in every language. No exchange-rate conversion.
export function formatMoney(value: number, locale: Locale) {
  return new Intl.NumberFormat(localeTags[locale], { style: 'currency', currency: 'BRL' }).format(value);
}
