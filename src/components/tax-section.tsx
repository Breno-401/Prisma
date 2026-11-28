'use client';

import { useLocale } from './locale-provider';

import './tax-section.css';
import { SupplierDemo } from './supplier-demo';

export function TaxSection() {
  const { t } = useLocale();
  return <section className="tax-section section-pad tax-experience" aria-labelledby="supplier-title"><div className="container">
    <SupplierDemo/>
    <p className="tax-proposal">{t('Crédito não é desconto do fornecedor nem dinheiro recebido imediatamente. Elegibilidade, aproveitamento e efeitos dependem das condições legais. O regime híbrido não é necessariamente mais vantajoso.')}</p>
    <a className="fiscal-source" href="https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/setembro/simples-nacional-2027-entenda-os-novos-prazos-e-faca-sua-escolha-com-consciencia-e-tranquilidade/" target="_blank" rel="noopener noreferrer">{t('Opção de IBS/CBS no regime regular · Receita Federal')}</a>
  </div></section>;
}
