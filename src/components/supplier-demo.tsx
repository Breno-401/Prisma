'use client';

import { useState, type CSSProperties } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { useLocale } from './locale-provider';
import { LandingValue } from './landing-value';
import { compareSuppliers, type TaxScenario } from '@/lib/commercial-scenarios';
import './discovery.css';

export function SupplierDemo() {
  const { t, money } = useLocale();
  const [regime, setRegime] = useState<TaxScenario>('simples');
  const [eligible, setEligible] = useState(false);
  const result = compareSuppliers(regime, eligible);
  return <div id="fornecedores" className="supplier-experience" data-particle-quiet>
    <div className="supplier-meaning">
      <h2 id="supplier-title">{t('O fornecedor mais barato nem sempre é o mais econômico.')}</h2>
      <p>{t('Compare a compra do mesmo produto. Créditos são hipóteses sujeitas à elegibilidade e ao aproveitamento integral.')}</p>
      <a className="inline-action supplier-next" href="#supplier-controls">{t('Comparar minhas compras')} <ArrowRight size={15} aria-hidden="true"/></a>
    </div>
    <div className="supplier-interaction">
      <div className="supplier-controls" id="supplier-controls">
        <p id="supplier-instruction">{t('Altere o regime tributário e veja como sua decisão de compra pode mudar.')}</p>
        <fieldset className="supplier-regimes" aria-describedby="supplier-instruction">
          <legend className="discovery-sr-only">{t('Cenário tributário')}</legend>
          <label><input type="radio" name="supplier-regime" value="simples" checked={regime === 'simples'} onChange={() => setRegime('simples')}/><span>{t('Simples tradicional')}</span></label>
          <label><input type="radio" name="supplier-regime" value="regular" checked={regime === 'regular'} onChange={() => setRegime('regular')}/><span>{t('Simples híbrido')}</span></label>
        </fieldset>
        <label className="supplier-eligibility"><input type="checkbox" checked={regime === 'regular' && eligible} disabled={regime === 'simples'} onChange={event => setEligible(event.target.checked)}/><span>{t('Simular créditos integralmente elegíveis e aproveitáveis')}<small>{regime === 'simples' ? t('No Simples tradicional, esta simulação não desconta créditos de IBS/CBS das compras.') : t('Marque somente para explorar essa hipótese. Créditos não são automáticos nem garantidos.')}</small></span></label>
      </div>
      <div className="supplier-context" aria-live="polite" aria-atomic="true" data-result={regime + '-' + result.useCredits}>
        <span>{result.useCredits ? t('Com os créditos simulados') : t('Sem descontar créditos')}</span>
        <strong>{t('Fornecedor ')}{result.preferred}</strong>
        <p><LandingValue>{money(result.difference)}</LandingValue>{t(' a menos no custo desta compra.')}</p>
        <p className="supplier-conclusion">{result.useCredits
          ? t('Nesta hipótese, B custa mais na nota, mas representa menos para a empresa após os créditos simulados.')
          : regime === 'regular'
            ? t('Sem confirmar a hipótese de créditos, A continua com o menor custo. Compare também frete e condições de pagamento.')
            : t('Sem descontar créditos, A exige menos dinheiro nesta compra. Compare também frete e condições de pagamento.')}</p>
      </div>
      <div className="supplier-options">{result.suppliers.map(supplier => {
        const preferred = result.preferred === supplier.id;
        return <div className="supplier-offer" key={supplier.id} data-preferred={preferred}>
          <div className="supplier-offer-heading"><span>{t('Fornecedor ')}{supplier.id}</span><span className="supplier-verdict">{preferred && <Check size={13} aria-hidden="true"/>}{preferred ? t('Menor custo') : t('Maior custo')}</span></div>
          <div className="supplier-cash"><span>{t('Valor da compra')}</span><strong>{money(supplier.purchase)}</strong></div>
          <dl className="supplier-credit-ledger"><div><dt>{t('Crédito potencial')}</dt><dd>{money(supplier.potentialCredit)}</dd></div><div><dt>{t('Crédito utilizado nesta simulação')}</dt><dd><LandingValue>{money(supplier.consideredCredit)}</LandingValue></dd></div></dl>
          <div className="supplier-net"><span title={t('Custo econômico estimado')}>{t('Quanto essa compra representa para sua empresa')}</span><strong><LandingValue>{money(supplier.netCost)}</LandingValue></strong></div>
          <div className="supplier-cost-track" aria-hidden="true"><span style={{ '--supplier-ratio': supplier.netCost / 1050 } as CSSProperties}/></div>
        </div>;
      })}</div>
      <details className="supplier-settings"><summary>{t('Entender regimes, créditos e condições')}</summary>
        <p>{t('O regime regular também pode se aplicar ao optante pelo Simples, conforme sua opção e as regras legais.')}</p>
        <table className="comparison-table"><caption>{t('Compra consolidada: considere frete e descontos negociados. Valores hipotéticos, sem alíquotas oficiais.')}</caption><thead><tr><th scope="col">{t('Nesta compra')}</th><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody><tr><th scope="row">{t('Possível crédito')}</th><td>{money(30)}</td><td>{money(120)}</td></tr><tr><th scope="row">{t('Crédito utilizado nesta simulação')}</th>{result.suppliers.map(s => <td key={s.id}>{money(s.consideredCredit)}</td>)}</tr></tbody></table>
        <p>{t('Créditos só são descontados se você marcar a hipótese de elegibilidade. Não representam valores efetivamente apropriados ou utilizados.')}</p>
      </details>
    </div>
  </div>;
}
