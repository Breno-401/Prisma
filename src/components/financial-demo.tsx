import { ProductMockup } from './product-mockup';
import { Reveal } from './vendor/animations/reveal/Reveal';

export function FinancialDemo() {
  return <section id="demonstracao" className="section-pad demo-section" aria-labelledby="demo-title">
    <div className="container">
      <Reveal variant="rise" distance={16}><div className="diagnosis-intro"><h2 id="demo-title">Vender mais não significa <span>ganhar mais.</span></h2><p>Seu concorrente baixou o preço. Veja o que acontece com a sobra de cada venda se você fizer o mesmo.</p></div></Reveal>
      <ProductMockup/>
    </div>
  </section>;
}
