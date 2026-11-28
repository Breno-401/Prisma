'use client';

import { useLocale } from './locale-provider';

import { useState } from 'react';
import { LandingValue } from './landing-value';
import { compareSuppliers, type TaxScenario } from '@/lib/commercial-scenarios';


export function SupplierDemo() {
  const { t, money } = useLocale();
  const [regime, setRegime] = useState<TaxScenario>('simples');
  const [eligible, setEligible] = useState(false);
  const result = compareSuppliers(regime, eligible);
  return <div id="fornecedores" className="supplier-experience" data-particle-quiet>
    <div className="supplier-meaning"><h2 id="supplier-title">{t("O fornecedor mais barato nem sempre é o mais econômico.")}</h2><p>{t("Compare a compra do mesmo produto. Créditos são hipóteses sujeitas à elegibilidade e ao aproveitamento integral.")}</p><div className="supplier-context" aria-live="polite"><span>{result.useCredits ? t("Com os créditos simulados") : t("Sem descontar créditos")}</span><strong>{t("Fornecedor ")}{result.preferred}</strong><p>{money(result.difference)} {t(" a menos no custo desta compra.")}</p></div></div>
    <div className="supplier-interaction"><div className="supplier-options">{result.suppliers.map(supplier => <div className="supplier-offer" key={supplier.id} data-preferred={result.preferred === supplier.id}><span>{t("Fornecedor ")}{supplier.id}</span><div className="supplier-cash"><span>{t("Sai do caixa")}</span><strong>{money(supplier.purchase)}</strong></div><p>{t('Crédito potencial')}: {money(supplier.potentialCredit)}</p><p>{t('Crédito considerado')}: {money(supplier.consideredCredit)}</p><strong><LandingValue>{money(supplier.netCost)}</LandingValue></strong><span>{t("Custo econômico estimado")}</span><div className="supplier-cost-track" aria-hidden="true"><span style={{width:`${supplier.netCost / 1050 * 100}%`}}/></div></div>)}</div>
      <details className="supplier-settings"><summary>{t("Explorar custos, regimes e créditos")}</summary><label htmlFor="tax-scenario">{t("Cenário tributário")}<select id="tax-scenario" value={regime} onChange={event => setRegime(event.target.value as TaxScenario)}><option value="simples">{t("Simples Nacional tradicional")}</option><option value="regular">{t("Simples híbrido (IBS/CBS regular)")}</option></select></label><p>{t("O regime regular também pode se aplicar ao optante pelo Simples, conforme sua opção e as regras legais.")}</p><label className="eligibility-option"><input type="checkbox" checked={eligible} disabled={regime === 'simples'} onChange={event => setEligible(event.target.checked)}/><span>{t("Considerar créditos permitidos neste exemplo")}<span>{t("Hipótese sujeita à elegibilidade legal da compra e do regime.")}</span></span></label><table className="comparison-table"><caption>{t("Compra consolidada: considere frete e descontos negociados. Valores hipotéticos, sem alíquotas oficiais.")}</caption><thead><tr><th scope="col">{t("Nesta compra")}</th><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody><tr><th scope="row">{t("Possível crédito")}</th><td>{money(30)}</td><td>{money(120)}</td></tr><tr><th scope="row">{t("Crédito usado no exemplo")}</th>{result.suppliers.map(s => <td key={s.id}>{money(s.consideredCredit)}</td>)}</tr></tbody></table><p>{regime === 'simples' ? t("No Simples tradicional, esta simulação não desconta créditos de IBS/CBS das compras.") : t("Créditos só são descontados se você marcar a hipótese de elegibilidade. Não representam valores efetivamente apropriados ou utilizados.")}</p></details>
    </div>
  </div>;
}
