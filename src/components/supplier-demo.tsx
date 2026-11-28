'use client';

import { useState } from 'react';
import { compareSuppliers, type TaxScenario } from '@/lib/commercial-scenarios';

const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function SupplierDemo() {
  const [regime, setRegime] = useState<TaxScenario>('simples');
  const [eligible, setEligible] = useState(false);
  const result = compareSuppliers(regime, eligible);
  return <div id="fornecedores" className="supplier-experience" data-particle-quiet>
    <div className="supplier-meaning"><h3>O fornecedor mais barato nem sempre é o mais econômico.</h3><p>Compare a compra de um lote de suplementos em dois cenários. Sem créditos, A custa menos. Com a hipótese de créditos elegíveis, B pode compensar.</p><div className="supplier-context" aria-live="polite"><span>{result.useCredits ? 'Com os créditos simulados' : 'Sem descontar créditos'}</span><strong>Fornecedor {result.preferred}</strong><p>{money(result.difference)} a menos no custo desta compra.</p></div></div>
    <div className="supplier-interaction"><div className="supplier-options">{result.suppliers.map(supplier => <div className="supplier-offer" key={supplier.id} data-preferred={result.preferred === supplier.id}><span>Fornecedor {supplier.id}</span><p>Compra por {money(supplier.purchase)}</p><strong>{money(supplier.netCost)}</strong><span>custo no cenário escolhido</span><div className="supplier-cost-track" aria-hidden="true"><span style={{width:`${supplier.netCost / 1050 * 100}%`}}/></div></div>)}</div>
      <details className="supplier-settings"><summary>Explorar custos, regimes e créditos</summary><label htmlFor="tax-scenario">Cenário tributário<select id="tax-scenario" value={regime} onChange={event => setRegime(event.target.value as TaxScenario)}><option value="simples">Simples Nacional tradicional</option><option value="regular">Regime regular de IBS/CBS</option></select></label><p>O regime regular também pode se aplicar ao optante pelo Simples, conforme sua opção e as regras legais.</p><label className="eligibility-option"><input type="checkbox" checked={eligible} disabled={regime === 'simples'} onChange={event => setEligible(event.target.checked)}/><span>Considerar créditos permitidos neste exemplo<span>Hipótese sujeita à elegibilidade legal da compra e do regime.</span></span></label><table className="comparison-table"><caption>Compra consolidada: considere frete e descontos negociados. Valores hipotéticos, sem alíquotas oficiais.</caption><thead><tr><th scope="col">Nesta compra</th><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody><tr><th scope="row">Possível crédito</th><td>R$ 30,00</td><td>R$ 100,00</td></tr><tr><th scope="row">Crédito usado no exemplo</th>{result.suppliers.map(s => <td key={s.id}>{money(s.consideredCredit)}</td>)}</tr></tbody></table><p>{regime === 'simples' ? 'No Simples tradicional, esta simulação não desconta créditos de IBS/CBS das compras.' : 'Créditos só são descontados se você marcar a hipótese de elegibilidade. Não representam valores efetivamente apropriados ou utilizados.'}</p></details>
    </div>
  </div>;
}
