import { ProductMockup } from './product-mockup';
import { Reveal } from './vendor/animations/reveal/Reveal';

export function FinancialDemo() {
  return <section id="demonstracao" className="section-pad demo-section" aria-labelledby="demo-title">
    <div className="container">
      <Reveal variant="rise" distance={16}><div className="diagnosis-intro"><p className="section-eyebrow">Uma decisão de preço. Dois resultados.</p><h2 id="demo-title">Vale a pena baixar seu preço para <span>acompanhar a concorrência?</span></h2><p>Seu concorrente baixou o preço de um whey. Antes de fazer o mesmo, descubra quanto dinheiro pode deixar de sobrar em cada venda.</p></div></Reveal>
      <ProductMockup/>
    </div>
  </section>;
}
