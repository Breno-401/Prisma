'use client';

import { useLocale } from './locale-provider';
import { isLocale } from '@/lib/locale';
import { LanguagePopover } from './vendor/brenoweb/language/LanguagePopover';

// Original BrenoWeb LanguageSwitcher options and popover, with Prisma's locale store.
const options = [
  { value: 'pt', shortLabel: 'PT', label: 'Português', lang: 'pt-BR' },
  { value: 'en', shortLabel: 'EN', label: 'English', lang: 'en' },
  { value: 'es', shortLabel: 'ES', label: 'Español', lang: 'es' },
];
export function LanguageSwitcher() {
  const { locale, changeLocale, t } = useLocale();
  return <LanguagePopover options={options} value={locale} ariaLabel={t('Idioma')} className="prisma-language-switcher" onChange={next => { if (isLocale(next)) changeLocale(next); }}/>;
}
