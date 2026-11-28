'use client';

import { useState } from 'react';
import { FlaskConical, Package, ShieldCheck, TriangleAlert } from 'lucide-react';
import { PrismaMark } from './brand';
import { getIllustrativeComparison, pricingExample } from '@/lib/pricing-example';
import './product-mockup.css';

const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const comparison = getIllustrativeComparison();

export function ProductMockup() {
  const [scenario, setScenario] = useState<'current' | 'comparison'>('comparison');
  const isComparison = scenario === 'comparison';
  return <article className="product-window" id="analise" aria-label="Demonstração ilustrativa de análise de preço" tabIndex={-1}>
    <div className="product-chrome">
      <span className="product-app-name"><PrismaMark/><span>PRISMA</span><span className="product-divider"/><span className="product-route">Diagnóstico</span></span>
      <span className="simulation-label"><FlaskConical size={13} aria-hidden="true"/>Simulação ilustrativa</span>
    </div>
    <div className="product-body">
      <div className="product-heading"><span className="product-icon"><Package size={23} strokeWidth={1.5} aria-hidden="true"/></span><div><h2>{pricingExample.product}</h2><p>Um produto. Duas decisões de preço.</p></div></div>
      <dl className="product-costs">
        <div><dt>Custo de aquisição</dt><dd>{money(pricingExample.acquisitionCost)}</dd></div>
        <div><dt>Despesas variáveis</dt><dd>{pricingExample.variableRate * 100}% <span>sobre a venda</span></dd></div>
      </dl>
      <fieldset className="price-scenarios">
        <legend>Compare os cenários</legend>
        <div className="scenario-grid">
          <label className="price-scenario" data-selected={!isComparison}>
            <input type="radio" name="price-scenario" value="current" checked={!isComparison} onChange={() => setScenario('current')}/>
            <span className="scenario-name">Seu preço atual</span>
            <strong className="scenario-price">{money(pricingExample.currentPrice)}</strong>
            <span className="scenario-contribution-label">Contribuição unitária</span>
            <strong className="scenario-contribution">{money(comparison.currentContribution)}</strong>
            <span className="contribution-track" aria-hidden="true"><span/></span>
          </label>
          <label className="price-scenario price-scenario-competitor" data-selected={isComparison}>
            <input type="radio" name="price-scenario" value="comparison" checked={isComparison} onChange={() => setScenario('comparison')}/>
            <span className="scenario-name">Igualar concorrente</span>
            <strong className="scenario-price">{money(pricingExample.comparisonPrice)}</strong>
            <span className="scenario-contribution-label">Contribuição unitária</span>
            <strong className="scenario-contribution">{money(comparison.comparisonContribution)}</strong>
            <span className="contribution-track" aria-hidden="true"><span style={{ width: `${comparison.comparisonContribution / comparison.currentContribution * 100}%` }}/></span>
          </label>
        </div>
      </fieldset>
      <div className="price-insight" data-warning={isComparison} role="status" aria-live="polite" aria-atomic="true">
        <div className="insight-title">{isComparison ? <TriangleAlert size={17} aria-hidden="true"/> : <ShieldCheck size={17} aria-hidden="true"/>}<strong>{isComparison ? `${Math.round(comparison.contributionDrop * 100)}% menos contribuição por unidade` : 'Contribuição antes dos custos fixos'}</strong></div>
        {isComparison ? <p>Você precisaria vender <strong>{comparison.volumeMultiplier.toLocaleString('pt-BR', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}× o volume atual</strong> para manter a mesma contribuição total.</p> : <p>No preço atual, <strong>{money(comparison.currentContribution)} por unidade</strong> ajudam a cobrir os custos fixos da loja. Esse valor ainda não é lucro líquido.</p>}
      </div>
      <p className="product-footnote">Concorrente hipotético. Valores ilustrativos, sem previsão de demanda. Contribuição não é lucro líquido.</p>
    </div>
  </article>;
}
