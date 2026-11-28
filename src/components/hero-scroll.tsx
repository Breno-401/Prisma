'use client';

import { useLocale } from './locale-provider';

// Chevron geometry reused from Breno-401/breno-web/src/components/Icon.tsx.
// The Library has no standalone animated scroll asset in the inspected main.
import './hero-scroll.css';

export function HeroScroll() {
  const { t } = useLocale();
  return <a className="hero-scroll" href="#demonstracao" aria-label={t("Explorar a demonstração ilustrativa de precificação")}>
    <span className="scroll-glyph" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg></span>
    <span>{t("Explore a simulação")}</span>
  </a>;
}
