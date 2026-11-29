'use client';

import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { documentLocaleTag, formatMoney, isLocale, localeTags, translate, type Locale } from '@/lib/locale';

const key = 'prisma-locale';
const listeners = new Set<() => void>();
let transientLocale: Locale | undefined;
function getLocale(): Locale {
  if (transientLocale) return transientLocale;
  try { const saved = localStorage.getItem(key); return isLocale(saved) ? saved : 'pt'; } catch { return 'pt'; }
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  const sync = (event: StorageEvent) => { if (event.key === key || event.key === null) { transientLocale = undefined; listener(); } };
  window.addEventListener('storage', sync);
  return () => { listeners.delete(listener); window.removeEventListener('storage', sync); };
}
function changeLocale(locale: Locale) {
  transientLocale = locale;
  try { localStorage.setItem(key, locale); } catch { /* The selection still works when storage is unavailable. */ }
  listeners.forEach(listener => listener());
}
function makeValue(locale: Locale) {
  return {
    locale, localeTag: localeTags[locale], changeLocale,
    t: (source: string, values?: Record<string, string | number>) => translate(source, locale, values),
    money: (value: number) => formatMoney(value, locale),
    units: (value: number) => value.toLocaleString(localeTags[locale]),
  };
}
const LocaleContext = createContext(makeValue('pt'));
export function LocaleProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const locale = useSyncExternalStore(subscribe, getLocale, () => 'pt' as Locale);
  const value = useMemo(() => makeValue(locale), [locale]);
  useEffect(() => {
    document.documentElement.lang = documentLocaleTag(locale,pathname);
  }, [locale,pathname]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
export function useLocale() { return useContext(LocaleContext); }
