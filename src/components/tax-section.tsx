import './tax-section.css';
import { TaxFlow } from './tax-flow';
import { SupplierDemo } from './supplier-demo';

export function TaxSection() {
  return <section id="reforma" className="tax-section section-pad tax-experience" aria-labelledby="tax-title"><div className="container">
    <div className="tax-moment-heading"><h2 id="tax-title">Os impostos vão mudar.<br/><span>Suas decisões também.</span></h2><p>Preço, frete, descontos e tributos podem esconder oportunidades na compra de suplementos. Compare o custo efetivo, respeitando seu regime tributário.</p></div>
    <SupplierDemo/>
    <details className="fiscal-flow-details"><summary>Da nota fiscal à decisão de preço: explore o fluxo proposto</summary><TaxFlow/></details>
    <details className="tax-credit-details"><summary>O que muda em 2027 e como os créditos funcionam</summary><p>A transição tributária é gradual. Em 2027, nem todos os tributos atuais serão substituídos. A elegibilidade de créditos depende do regime, da classificação fiscal e das condições legais, sem benefícios automáticos pela categoria do suplemento.</p><div className="tax-stages" aria-label="Etapas distintas da análise de créditos"><div><strong>Tributo informado</strong><span>O que consta na nota.</span></div><div><strong>Crédito potencial</strong><span>Uma possibilidade a verificar.</span></div><div><strong>Crédito apropriável</strong><span>O que as regras permitem.</span></div><div><strong>Crédito utilizado</strong><span>O aproveitamento na apuração.</span></div></div><a href="https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/reforma-tributaria-do-consumo/entenda" target="_blank" rel="noopener noreferrer">Consulte a transição na Receita Federal</a></details>
    <p className="tax-proposal">Da nota fiscal à decisão de preço. Simulação com valores hipotéticos. Inteligência tributária e importação de XML são capacidades propostas, sem integração fiscal ativa.</p>
  </div></section>;
}
