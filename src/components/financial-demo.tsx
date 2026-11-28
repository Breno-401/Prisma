import { ProductMockup } from './product-mockup';
import { Reveal } from './vendor/animations/reveal/Reveal';

export function FinancialDemo() {
  return <section id="demonstracao" className="section-pad demo-section" aria-labelledby="demo-title">
    <div className="container">
      <Reveal variant="rise" distance={16}><div className="section-intro"><h2 id="demo-title">Vender mais não significa <span>ganhar mais.</span></h2><p>Descubra como uma simples decisão de preço pode transformar a rentabilidade dos seus suplementos.</p></div></Reveal>
      <div className="demo-layout"><div className="demo-perspective"><span className="small-label">O preço muda. O impacto também.</span><p>Baixar de R$ 129,90 para R$ 99,90 parece uma decisão de R$ 30.</p><p>Mas, neste exemplo, ela consome cerca de <strong>70% da contribuição de cada unidade.</strong></p><div className="demo-equation"><span>Preço de venda</span><span>− Despesas variáveis</span><span>− Aquisição</span><strong>= Contribuição unitária</strong></div><p className="fine-print">Contribuição ajuda a cobrir as despesas fixas. Ela ainda não é lucro líquido.</p></div><ProductMockup/></div>
    </div>
  </section>;
}
