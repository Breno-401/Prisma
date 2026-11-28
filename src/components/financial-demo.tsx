'use client';

import { useLocale } from './locale-provider';

import { ProductMockup } from './product-mockup';
import { Reveal } from './vendor/animations/reveal/Reveal';

export function FinancialDemo() {
  const { t } = useLocale();
  return <section id="demonstracao" className="section-pad demo-section" aria-labelledby="demo-title">
    <div className="container">
      <Reveal variant="rise" distance={16}><div className="diagnosis-intro"><h2 id="demo-title">{t("Vale a pena baixar seu preço para ")}<span>{t("acompanhar a concorrência?")}</span></h2><p>{t("Explore preços, compras e descontos. Veja o impacto de cada hipótese no resultado da sua loja.")}</p></div></Reveal>
      <ProductMockup/>
    </div>
  </section>;
}
