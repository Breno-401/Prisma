'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, FileText } from 'lucide-react';
import { useLocale } from './locale-provider';
import { LandingValue } from './landing-value';
import { compareSuppliers, type TaxScenario } from '@/lib/commercial-scenarios';
import './unified-tax.css';

export function SupplierDemo() {
  const { t, money } = useLocale();
  const [regime, setRegime] = useState<TaxScenario>('simples');
  const [eligible, setEligible] = useState(false);
  const result = compareSuppliers(regime, eligible);
  const conclusion = result.useCredits
    ? t('B custa {extra} a mais na nota, mas representa {difference} a menos no custo econômico desta hipótese.', { extra: money(result.suppliers[1].purchase - result.suppliers[0].purchase), difference: money(result.difference) })
    : regime === 'regular'
      ? t('Sem ativar a hipótese de créditos elegíveis, A continua com o menor custo: {difference} a menos nesta compra.', { difference: money(result.difference) })
      : t('Sem descontar créditos próprios de IBS/CBS, A exige {difference} a menos nesta compra.', { difference: money(result.difference) });

  function choose(next: TaxScenario) {
    setRegime(next);
    if (next === 'simples') setEligible(false);
  }

  return <div id="fornecedores" className="unified-tax-experience" data-particle-quiet>
    <div className="unified-tax-heading">
      <h2 id="supplier-title">{t('O fornecedor mais barato nem sempre é o mais econômico.')}</h2>
      <p>{t('Descubra como os créditos tributários podem mudar sua decisão de compra.')}</p>
    </div>
    <div id="como-funciona" className="unified-tax-workspace">
      <div className="unified-tax-controls">
        <fieldset className="unified-tax-regimes" aria-describedby="unified-tax-assumptions">
          <legend>{t('Compare os cenários tributários')}</legend>
          <div>
            <label><input type="radio" name="unified-tax-regime" value="simples" checked={regime === 'simples'} onChange={() => choose('simples')}/><span>{t('Simples tradicional')}</span></label>
            <label><input type="radio" name="unified-tax-regime" value="regular" checked={regime === 'regular'} onChange={() => choose('regular')}/><span>{t('Simples híbrido')}<small>{t('IBS/CBS no regime regular')}</small></span></label>
          </div>
        </fieldset>
        <label className="unified-tax-eligibility">
          <input type="checkbox" checked={regime === 'regular' && eligible} disabled={regime === 'simples'} onChange={(event) => setEligible(event.target.checked)}/>
          <span>{t('Simular créditos elegíveis e integralmente aproveitáveis')}<small>{regime === 'simples' ? t('Sem créditos próprios de IBS/CBS neste cenário.') : t('Hipótese ilustrativa a confirmar. Créditos não são automáticos.')}</small></span>
        </label>
      </div>
      <p id="unified-tax-assumptions" className="unified-tax-assumptions">{t('Duas notas fictícias. Mesmo produto, quantidade e condições de compra; nenhum arquivo real é processado.')}</p>
      <div className="unified-tax-invoices">{result.suppliers.map((supplier) => {
        const preferred = supplier.id === result.preferred;
        return <article className="unified-tax-invoice" data-preferred={preferred} key={supplier.id} aria-labelledby={`unified-supplier-${supplier.id}`}>
          <header>
            <div><FileText size={19} aria-hidden="true"/><h3 id={`unified-supplier-${supplier.id}`}>{t('Fornecedor {supplier}', { supplier: supplier.id })}</h3></div>
            <span className="unified-tax-invoice-label">{t('Nota fictícia {supplier}', { supplier: supplier.id })}</span>
          </header>
          <dl>
            <div className="unified-tax-cash"><dt>{t('Valor pago ao fornecedor')}</dt><dd>{money(supplier.purchase)}</dd></div>
            <div><dt>{t('Crédito potencial hipotético')}</dt><dd>{money(supplier.potentialCredit)}</dd></div>
            <div className="unified-tax-credit"><dt>{t('Crédito considerado neste cenário')}</dt><dd><LandingValue>{money(supplier.consideredCredit)}</LandingValue></dd></div>
            <div className="unified-tax-economic"><dt>{t('Custo econômico estimado')}</dt><dd><LandingValue>{money(supplier.netCost)}</LandingValue></dd></div>
          </dl>
          <div className="unified-tax-verdict">{preferred ? <span><Check size={14} aria-hidden="true"/>{t('Menor custo neste cenário')}</span> : <span>{t('Compare além do valor da nota')}</span>}</div>
        </article>;
      })}</div>
      <div className="unified-tax-result">
        <div aria-live="polite" aria-atomic="true"><strong>{t('Fornecedor {supplier}', { supplier: result.preferred })}</strong><p>{conclusion}</p></div>
        <Link href="/plataforma/tributario" className="button button-secondary">{t('Explorar análise tributária')}<ArrowRight size={16} aria-hidden="true"/></Link>
      </div>
      <p className="unified-tax-caution">{t('O valor pago não muda. Crédito não é desconto do fornecedor, depósito imediato ou benefício garantido. O híbrido não é necessariamente mais vantajoso.')}</p>
    </div>
  </div>;
}
