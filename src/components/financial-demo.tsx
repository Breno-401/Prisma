'use client';

import { useLocale } from './locale-provider';

import { ProductMockup } from './product-mockup';
import { Reveal } from './vendor/animations/reveal/Reveal';
import { PricingLab } from './tax-product-sections';

export function FinancialDemo() {
  const { t } = useLocale();
  return <section id="demonstracao" className="section-pad demo-section" aria-labelledby="demo-title">
    <div className="container">
      <Reveal variant="rise" distance={16}><div className="diagnosis-intro"><h2 id="demo-title">{t('Entenda quanto cobrar.')}<br/><span>{t('E por quê.')}</span></h2><p>{t('Compare preço mínimo, preço-alvo e uma referência de mercado. Ajuste custos e despesas para entender cada resultado.')}</p></div></Reveal>
      <PricingLab/>
      <details className="advanced-pricing"><summary>{t('Explorar concorrência, compras e descontos')}</summary><ProductMockup id="comparacao-avancada"/></details>
    </div>
  </section>;
}
