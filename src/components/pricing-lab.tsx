'use client';

import { useState } from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useLocale } from './locale-provider';
import { pricingReferences } from '@/lib/pricing-references';
import { LandingValue } from './landing-value';

const initial = { cost: '80', expenses: '8', tax: '0', margin: '30', price: '129.90' };
const fields = [
  ['cost', 'Custo efetivo de aquisição'], ['expenses', 'Despesas variáveis (%)'],
  ['tax', 'Tributos sobre a venda (%)'], ['margin', 'Contribuição desejada (%)'], ['price', 'Preço atual'],
] as const;

export function PricingLab() {
  const { t, money, units } = useLocale();
  const [values, setValues] = useState(initial);
  const numbers = Object.fromEntries(Object.entries(values).map(([key,value])=>[key,value.trim()===''?NaN:Number(value)]));
  const result = pricingReferences(numbers.cost,numbers.expenses/100,numbers.tax/100,numbers.margin/100,numbers.price);
  const variableCost = numbers.price * numbers.expenses/100;
  const taxCost = numbers.price * numbers.tax/100;
  const basis = Math.max(numbers.price,numbers.cost+variableCost+taxCost,1);
  const invalidRates = numbers.expenses + numbers.tax >= 100;
  const renderField = ([key,label]: typeof fields[number]) => {
    const max=['expenses','tax','margin'].includes(key)?100:1000000;
    return <label key={key} htmlFor={`reference-${key}`}><span>{t(label)}</span><input id={`reference-${key}`} type="number" inputMode="decimal" min="0" max={max} step="0.01" value={values[key]} aria-invalid={!Number.isFinite(numbers[key])||numbers[key]<0||numbers[key]>max||(['expenses','tax'].includes(key)&&invalidRates)} aria-describedby={!result.valid?'reference-error':undefined} onChange={e=>setValues({...values,[key]:e.target.value})}/></label>;
  };

  return <div id="analise" className="pricing-lab product-analysis" data-particle-quiet>
    <header className="analysis-toolbar"><strong>PRISMA / {t('Precificação')}</strong><span>{t('Simulação ilustrativa')}</span></header>
    {result.valid ? <div className="analysis-results" aria-live="polite" data-result={result.contribution<0?'loss':'positive'}>
      <div className="price-references">
        <div className="target-reference"><span>{t('Preço-alvo')}</span><strong><LandingValue>{result.target===null?'—':money(result.target)}</LandingValue></strong><p>{t('Contribuição desejada: {value}%',{value:units(numbers.margin)})}</p></div>
        <div><span>{t('Preço mínimo')}</span><strong><LandingValue>{money(result.minimum)}</LandingValue></strong><p>{t('Custos e despesas variáveis')}</p></div>
        <div><span>{t('Referência de mercado')}</span><strong>{money(99.9)}</strong><p>{t('Concorrente hipotético, sem pesquisa real')}</p></div>
      </div>
      <div className="price-composition">
        <div className="contribution-value"><span title={t('Contribuição atual por unidade')}>{t('Quanto sobra por venda')}</span><strong><LandingValue>{money(result.contribution)}</LandingValue></strong><span>{result.currentMargin===null?'—':`${units(Number((result.currentMargin*100).toFixed(1)))}%`} {t('do preço atual')}</span></div>
        <div className="composition-detail"><h3>{t('Para onde vai cada venda')}</h3><div className="composition-track" aria-hidden="true">
          <span className="cost-part" style={{width:`${numbers.cost/basis*100}%`}}/>
          <span className="expense-part" style={{width:`${variableCost/basis*100}%`}}/>
          <span className="tax-part" style={{width:`${taxCost/basis*100}%`}}/>
          <span className="contribution-part" style={{width:`${Math.max(0,result.contribution)/basis*100}%`}}/>
        </div><details className="editorial-detail"><summary>{t('Ver composição da venda')}</summary><dl className="composition-legend">
          <div><dt><i className="cost-part"/>{t('Aquisição')}</dt><dd>{money(numbers.cost)}</dd></div>
          <div><dt><i className="expense-part"/>{t('Despesas')}</dt><dd>{money(variableCost)}</dd></div>
          <div><dt><i className="tax-part"/>{t('Tributos')}</dt><dd>{money(taxCost)}</dd></div>
          <div><dt><i className="contribution-part"/>{t('Contribuição')}</dt><dd>{money(result.contribution)}</dd></div>
        </dl></details></div>
      </div>
      {result.target===null&&<p className="pricing-error">{t('A margem desejada não cabe nessas premissas. Reduza as taxas ou a margem para calcular um alvo finito.')}</p>}
      {result.contribution<0&&<p className="pricing-error">{t('Nesta hipótese, os custos superam o preço de venda.')}</p>}
    </div> : <p role="alert" id="reference-error" className="pricing-error">{t('Informe valores válidos. A soma de despesas e tributos deve ser menor que 100%.')}</p>}
    <div className="analysis-controls">
      <div className="analysis-controls-heading"><h3>{t('Simular meus preços')}</h3><p>{t('Altere os valores e acompanhe quanto sobra em cada venda.')}</p></div>
      <div className="pricing-inputs pricing-primary">{fields.filter(([key])=>key==='cost'||key==='price').map(renderField)}</div>
      <details className="analysis-secondary"><summary><SlidersHorizontal size={16} aria-hidden="true"/>{t('Taxas e contribuição desejada')}</summary><div className="pricing-inputs">{fields.filter(([key])=>key!=='cost'&&key!=='price').map(renderField)}</div></details>
      <button type="button" className="inline-action restore-example" onClick={()=>setValues(initial)}><RotateCcw size={15} aria-hidden="true"/>{t('Restaurar exemplo')}</button>
    </div>
    <p className="fine-print analysis-note">{t('Taxas são hipóteses editáveis, não alíquotas oficiais. Zero no campo de tributos não significa isenção. Contribuição não é lucro líquido; preços não garantem demanda ou competitividade.')}</p>
  </div>;
}
