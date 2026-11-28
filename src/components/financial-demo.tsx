'use client';

import { useLocale } from './locale-provider';

import { ProductMockup } from './product-mockup';
import { PricingLab } from './pricing-lab';
import { ArrowRight } from 'lucide-react';
import './demonstration-discovery.css';

export function FinancialDemo() {
  const { t } = useLocale();
  return <section id="demonstracao" className="section-pad demo-section" aria-labelledby="demo-title">
    <div className="container">
      <div className="diagnosis-intro"><h2 id="demo-title">{t('Entenda quanto cobrar.')}<br/><span>{t('E por quê.')}</span></h2><p>{t('Compare preço mínimo, preço-alvo e uma referência de mercado. Ajuste custos e despesas para entender cada resultado.')}</p></div>
      <PricingLab/>
      <div className="advanced-pricing discovery-market"><h3>{t('Uma compra, três decisões possíveis.')}</h3><p>{t('Compare outro preço, negocie a compra ou teste um desconto. Veja o efeito no que sobra por venda.')}</p><ProductMockup id="comparacao-avancada"/></div>
      <a className="inline-action journey-link" href="#retorno">{t('Simular meu retorno')}<ArrowRight size={16} aria-hidden="true"/></a>
    </div>
  </section>;
}
