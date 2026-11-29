'use client';

import { useLocale } from './locale-provider';
import { SupplierDemo } from './supplier-demo';
import './unified-tax.css';

const source = 'https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/setembro/simples-nacional-2027-entenda-os-novos-prazos-e-faca-sua-escolha-com-consciencia-e-tranquilidade/';

export function TaxSection() {
  const { t } = useLocale();
  return <section id="prisma" className="section-pad unified-tax" aria-labelledby="supplier-title">
    <div className="container">
      <SupplierDemo/>
      <details className="unified-tax-education">
        <summary>{t('Entenda como os créditos funcionam.')}</summary>
        <div>
          <p>{t('Um crédito tributário elegível pode compensar o tributo correspondente, conforme as regras aplicáveis. Isso não muda o valor pago ao fornecedor.')}</p>
          <p>{t('Nesta comparação, o crédito é considerado uma única vez no custo econômico. Não aplicamos um segundo abatimento de tributos sobre o mesmo valor.')}</p>
          <p>{t('No Simples tradicional, a simulação não considera créditos próprios de IBS/CBS. No híbrido, eles só entram quando você ativa a hipótese de elegibilidade e aproveitamento integral.')}</p>
          <p>{t('Os valores são fictícios e não resultam de alíquotas oficiais. Esta demonstração não apura ou compensa tributos nem recomenda mudança de regime. Confirme seu cenário com um contador.')}</p>
          <a href={source} target="_blank" rel="noopener noreferrer">{t('Opção de IBS/CBS no regime regular · Receita Federal')}</a>
        </div>
      </details>
    </div>
  </section>;
}
