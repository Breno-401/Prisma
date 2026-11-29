'use client';

import { useLocale } from './locale-provider';

import { ProductMockup } from './product-mockup';
import { PricingLab } from './pricing-lab';
import './demonstration-discovery.css';

export function FinancialDemo() {
  const { t } = useLocale();
  return <section id="demonstracao" className="section-pad demo-section" aria-labelledby="demo-title">
    <div className="container">
      <div className="diagnosis-intro"><h2 id="demo-title">{t('Entenda quanto cobrar.')}<br/><span>{t('E por quê.')}</span></h2><p>{t('Ajuste custo e preço. Veja quanto sobra em cada venda.')}</p></div>
      <PricingLab/>
      <details className="advanced-pricing discovery-market editorial-comparison"><summary>{t('Comparar preço, compra e desconto')}</summary><p>{t('Compare outro preço, negocie a compra ou teste um desconto. Veja o efeito no que sobra por venda.')}</p><ProductMockup id="comparacao-avancada"/></details>

    </div>
  </section>;
}
