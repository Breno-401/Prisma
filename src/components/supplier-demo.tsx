'use client';

import { useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { compareSuppliers, type TaxScenario } from '@/lib/commercial-scenarios';

const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function SupplierDemo() {
  const [regime, setRegime] = useState<TaxScenario>('simples');
  const [eligible, setEligible] = useState(false);
  const result = compareSuppliers(regime, eligible);
  const [a, b] = result.suppliers;
  return <section id="fornecedores" className="section-pad supplier-section" aria-labelledby="supplier-title"><div className="container supplier-layout">
    <div className="supplier-copy"><p className="section-eyebrow">Inteligência de fornecedores</p><h2 id="supplier-title">O fornecedor mais barato nem sempre é o <span>mais econômico.</span></h2><p>O preço anunciado é só o começo da comparação. As condições da compra e o tratamento tributário podem mudar o custo que entra na sua precificação.</p><p className="fine-print">Simulação de uma compra do mesmo suplemento. Valores e créditos hipotéticos, sem representar alíquotas oficiais da reforma.</p></div>
    <div className="supplier-simulation" data-theme-surface>
      <label className="field-label" htmlFor="tax-scenario">Escolha o cenário tributário</label>
      <div className="select-wrap"><select id="tax-scenario" value={regime} onChange={event=>setRegime(event.target.value as TaxScenario)}><option value="simples">Simples Nacional tradicional</option><option value="regular">Regime regular de IBS/CBS</option></select><ChevronDown size={18} aria-hidden="true"/></div>
      <p className="field-help">O regime regular também pode se aplicar ao optante pelo Simples, conforme sua opção e as regras legais.</p>
      <label className="eligibility-option"><input type="checkbox" checked={eligible} disabled={regime==='simples'} onChange={event=>setEligible(event.target.checked)}/><span>Assumir elegibilidade dos créditos neste exemplo<span>Hipótese da simulação, sujeita à verificação legal.</span></span></label>
      <table className="comparison-table"><caption>Comparação ilustrativa de fornecedores</caption><thead><tr><th scope="col">Nesta compra</th><th scope="col">Fornecedor A</th><th scope="col">Fornecedor B</th></tr></thead><tbody><tr><th scope="row">Aquisição</th><td>{money(a.purchase)}</td><td>{money(b.purchase)}</td></tr><tr><th scope="row">Crédito potencial</th><td>{money(a.potentialCredit)}</td><td>{money(b.potentialCredit)}</td></tr><tr><th scope="row">Crédito considerado</th><td>{money(a.consideredCredit)}</td><td>{money(b.consideredCredit)}</td></tr><tr className="table-total"><th scope="row">Custo líquido hipotético</th><td data-preferred={result.preferred==='A'}>{money(a.netCost)}</td><td data-preferred={result.preferred==='B'}>{money(b.netCost)}</td></tr></tbody></table>
      <div className="supplier-result" role="status" aria-live="polite" aria-atomic="true"><Check size={18} aria-hidden="true"/><p>Neste cenário, o <strong>fornecedor {result.preferred}</strong> tem custo <strong>{money(result.difference)} menor.</strong></p></div>
      <p className="fine-print">{regime==='simples' ? 'No Simples tradicional, esta demonstração não desconta créditos de IBS/CBS das compras.' : result.useCredits ? 'Créditos aplicados apenas à hipótese elegível deste exemplo. Não representam crédito efetivamente apropriado ou utilizado.' : 'Sem a hipótese de elegibilidade, os créditos não são descontados.'}</p>
    </div>
  </div></section>;
}
