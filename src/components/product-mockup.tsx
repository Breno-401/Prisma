'use client';

import { useState } from 'react';
import Image from 'next/image';
import { RotateCcw, ChevronDown } from 'lucide-react';
import { PrismaMark } from './brand';
import { comparePrices, defaultPricingInputs } from '@/lib/pricing-simulator';
import './product-mockup.css';

const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const units = (value: number) => value.toLocaleString('pt-BR');
const initial = { currentPrice: defaultPricingInputs.currentPrice.toFixed(2), comparisonPrice: defaultPricingInputs.comparisonPrice.toFixed(2), acquisitionCost: defaultPricingInputs.acquisitionCost.toFixed(2), variableRate: String(defaultPricingInputs.variableRate * 100), monthlyUnits: String(defaultPricingInputs.monthlyUnits) };
const numeric = (value: string) => value.trim() === '' ? NaN : Number(value);

export function ProductMockup() {
  const [fields, setFields] = useState(initial);
  const update = (field: keyof typeof initial, value: string) => setFields(previous => ({ ...previous, [field]: value }));
  const input = {
    currentPrice: numeric(fields.currentPrice), comparisonPrice: numeric(fields.comparisonPrice),
    acquisitionCost: numeric(fields.acquisitionCost), monthlyUnits: numeric(fields.monthlyUnits),
    variableRate: numeric(fields.variableRate) / 100,
  };
  const result = comparePrices(input);
  const field = (key: keyof typeof initial, label: string, percent = false) => <label className="simulator-field" htmlFor={`pricing-${key}`}><span>{label}</span><div><span aria-hidden="true">{key === 'monthlyUnits' ? '' : percent ? '%' : 'R$'}</span><input id={`pricing-${key}`} type="number" inputMode={key === 'monthlyUnits' ? 'numeric' : 'decimal'} min="0" max={percent ? '100' : '1000000'} step={key === 'monthlyUnits' ? '1' : '0.01'} value={fields[key]} onChange={event => update(key, event.target.value)} onBlur={() => { const value = numeric(fields[key]); if (!percent && key !== 'monthlyUnits' && Number.isFinite(value) && value >= 0 && value <= 1000000) update(key, value.toFixed(2)); }} aria-invalid={fields[key] === '' || !Number.isFinite(numeric(fields[key])) || numeric(fields[key]) < 0 || numeric(fields[key]) > (percent ? 100 : 1000000) || (key === 'monthlyUnits' && !Number.isInteger(numeric(fields[key])))} aria-describedby={!result.valid ? 'pricing-error' : undefined}/></div></label>;

  return <article className="product-window" id="analise" aria-label="Simulador ilustrativo de decisão de preço" tabIndex={-1} data-particle-quiet>
    <div className="product-chrome"><span className="product-app-name"><PrismaMark/>PRISMA <span>Diagnóstico</span></span><span className="simulation-label">Simulação ilustrativa</span></div>
    <div className="product-body">
      <header className="product-heading"><Image className="whey-photo" src="/whey-protein.webp" width={240} height={346} alt="Pote branco de whey protein do exemplo ilustrativo" unoptimized/><div><h3>Whey Protein 900g</h3><p className="product-assumptions">Compra: <strong>{Number.isFinite(input.acquisitionCost) ? money(input.acquisitionCost) : '—'}</strong><span> · </span>Taxas: <strong>{Number.isFinite(input.variableRate) ? `${(input.variableRate * 100).toLocaleString('pt-BR')}%` : '—'}</strong></p></div></header>
      <div className="scenario-grid">
        <div className="price-scenario">{field('currentPrice', 'Seu preço atual')}</div>
        <div className="price-scenario">{field('comparisonPrice', 'Igualar o concorrente')}</div>
      </div>
      <details className="simulator-controls"><summary>Personalizar custos e vendas <ChevronDown size={16} aria-hidden="true"/></summary><div className="simulator-fields">{field('acquisitionCost', 'Custo de compra')}{field('variableRate', 'Taxas sobre a venda', true)}{field('monthlyUnits', 'Unidades vendidas por mês')}</div></details>
      <div className="simulator-feedback" aria-live="polite" aria-atomic="true">
        {!result.valid ? <p id="pricing-error" className="pricing-error" role="alert">Preencha valores de 0 a 1.000.000. Use uma quantidade inteira de potes e taxas entre 0% e 100% para comparar.</p> : <>
          <div className="scenario-results">{[result.current, result.comparison].map((scenario, index) => {
            const maximum = Math.max(Math.abs(result.current.contribution), Math.abs(result.comparison.contribution), 1);
            return <div key={index} data-negative={scenario.contribution < 0}><span className="scenario-result-label">{scenario.contribution < 0 ? 'Perda por venda' : 'Quanto sobra por venda'}</span><strong className="scenario-contribution">{money(scenario.contribution)}</strong><span className="contribution-track" aria-hidden="true"><span style={{ width: `${Math.abs(scenario.contribution) / maximum * 100}%` }}/></span><span className="scenario-monthly">{money(scenario.monthly)} <span>em {units(input.monthlyUnits)} vendas/mês</span></span></div>;
          })}</div>
          <p className="price-consequence">{result.kind === 'reduced' ? <><strong>{money(result.unitDifference)} a menos por pote.</strong> Baixar {money(result.priceDifference)} no preço reduz em cerca de {Math.round(result.contributionDrop! * 100)}% o dinheiro que sobra em cada venda.</> : result.kind === 'loss' ? <strong>Neste preço, você perde dinheiro a cada unidade vendida, mesmo antes de pagar as despesas fixas da loja.</strong> : result.kind === 'zero' ? <strong>Neste preço, não sobra nada por venda para pagar as despesas fixas da loja.</strong> : result.kind === 'unchanged' ? <>Os dois preços deixam o mesmo valor disponível por venda.</> : result.kind === 'baseline-loss' ? <>Seu preço atual não deixa uma sobra positiva. O preço comparado deixa <strong>{money(result.comparison.contribution)} por venda.</strong></> : <>O preço comparado deixa <strong>{money(-result.unitDifference)} a mais por venda.</strong> Avalie a aceitação dos clientes antes de decidir.</>}</p>
          {result.requiredUnits !== null && input.monthlyUnits > 0 && <div className="volume-comparison"><h4>{result.additionalUnits! > 0 ? <>Mais <strong>{units(result.additionalUnits!)} potes</strong> para alcançar o resultado atual.</> : result.requiredUnits === input.monthlyUnits ? 'A mesma sobra mensal exige a mesma quantidade.' : 'A mesma sobra mensal pode exigir menos unidades.'}</h4>{[[input.monthlyUnits, 'No preço atual'], [result.requiredUnits, 'No preço comparado']].map(([quantity, label]) => <div className="volume-row" key={String(label)}><span>{label}</span><div aria-hidden="true"><span style={{ width: `${Number(quantity) / Math.max(input.monthlyUnits, result.requiredUnits!, 1) * 100}%` }}/></div><strong>{units(Number(quantity))} potes</strong></div>)}<p>Meta: {money(result.current.monthly)} disponíveis no mês. Quantidade arredondada para potes inteiros.</p></div>}
          <details className="pricing-guidance"><summary>O que a Prisma identificou <ChevronDown size={16} aria-hidden="true"/></summary><p>{result.kind === 'loss' ? 'Vender mais nesse preço aumenta a perda. Reavalie o preço, o custo de compra e as taxas antes de criar uma oferta.' : result.kind === 'zero' ? 'Aumentar as vendas não cria dinheiro para pagar aluguel, salários e energia. Reavalie esse preço ou negocie o custo de compra.' : result.kind === 'baseline-loss' ? 'Primeiro, corrija o resultado do preço atual. Não há uma sobra mensal positiva a compensar. Depois, compare as alternativas de preço.' : input.monthlyUnits === 0 ? 'Informe quantas unidades vende por mês para avaliar o impacto mensal. A comparação por venda já está disponível.' : result.kind === 'reduced' && result.additionalUnits === null ? 'A sobra por unidade é muito pequena para representar uma quantidade confiável de potes. Reavalie esse preço e seus custos antes de planejar mais vendas.' : result.kind === 'reduced' ? `Igualar o concorrente exigiria ${units(result.additionalUnits!)} unidades adicionais por mês para manter praticamente o mesmo valor disponível para cobrir as despesas da sua loja. Antes de baixar o preço, avalie se existe demanda para esse aumento. Você também pode ${input.acquisitionCost > 0 ? 'negociar o custo com seu fornecedor ou ' : ''}criar ofertas combinadas.` : result.kind === 'unchanged' ? 'Com preços iguais, não há mudança no resultado calculado. Experimente outro preço ou custo para comparar alternativas.' : 'A sobra por venda aumenta no preço comparado, mas esta simulação não prevê a demanda. Considere o mercado e a aceitação dos clientes.'}</p></details>
          <details className="calculation-details"><summary>Entenda o cálculo <ChevronDown size={16} aria-hidden="true"/></summary><p>Preço de venda − custo de compra − taxas sobre a venda = margem de contribuição por unidade.</p><div className="calculation-breakdown">{[result.current, result.comparison].map((scenario, index) => <div key={index}><strong>{index === 0 ? 'Preço atual' : 'Preço comparado'}</strong><span>Venda {money(scenario.price)}</span><span>− Compra {money(input.acquisitionCost)}</span><span>− Taxas {money(scenario.fees)}</span><strong>= {money(scenario.contribution)} por venda</strong></div>)}</div><p>Essa sobra ainda precisa cobrir aluguel, salários, energia e outras despesas fixas. <strong>Não é lucro líquido.</strong> A conta mensal usa os valores completos antes de arredondar os centavos na tela.</p><p>Na mesma quantidade de vendas, o preço comparado deixa {money(Math.abs(result.monthlyDifference))} {result.monthlyDifference >= 0 ? 'a menos' : 'a mais'} no mês. A simulação não prevê se a demanda aumentará.</p></details>
        </>}
      </div>
<details className="invisible-costs"><summary>O que pode estar ficando fora da conta?</summary><p>Frete e taxas esquecidos, descontos sem simulação, produtos com pouca sobra, fornecedores escolhidos só pela etiqueta e lotes próximos do vencimento. Investigue essas situações antes de concluir que vender mais resolve.</p></details>
      <div className="simulator-bottom"><p>Produto e concorrente hipotéticos. Sobra antes das despesas fixas.</p><button type="button" onClick={() => setFields(initial)}><RotateCcw size={14} aria-hidden="true"/>Restaurar exemplo</button></div>
    </div>
  </article>;
}
