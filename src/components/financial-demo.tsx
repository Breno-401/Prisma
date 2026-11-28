import { ProductMockup } from './product-mockup';
import { Reveal } from './vendor/animations/reveal/Reveal';

export function FinancialDemo() {
  return <section id="demonstracao" className="section-pad demo-section" aria-labelledby="demo-title">
    <div className="container">
      <Reveal variant="rise" distance={16}><div className="diagnosis-intro"><h2 id="demo-title">Uma promoção pode salvar seu estoque ou <span>comprometer sua margem.</span></h2><p>Deslize o desconto e veja o efeito sobre cada peça e sobre a coleção.</p></div></Reveal>
      <ProductMockup/>
    </div>
  </section>;
}
