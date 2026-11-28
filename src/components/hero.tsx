import { CircleCheck, Play } from 'lucide-react';
import { ButtonLink } from './ui';
import { PrismaParticles } from './prisma-particles';
import { ProductMockup } from './product-mockup';
import { HeroScroll } from './hero-scroll';
import './hero.css';

export function Hero() {
  return <section className="hero" id="inicio" aria-labelledby="hero-title">
    <div className="container hero-grid">
      <div className="hero-copy">
        <p className="hero-eyebrow">Inteligência de precificação para lojas de suplementos</p>
        <h1 id="hero-title">Precifique seus suplementos com <span>inteligência.</span></h1>
        <p className="hero-complement">Proteja sua margem antes de competir no preço.</p>
        <p className="hero-description">A Prisma ajuda varejistas de suplementação a calcular preços sustentáveis, comparar o mercado e tomar decisões comerciais mais inteligentes.</p>
        <div className="hero-actions">
          <ButtonLink href="#analise">Analisar meus preços</ButtonLink>
          <ButtonLink href="#demonstracao" variant="secondary"><Play size={14} aria-hidden="true"/>Ver demonstração</ButtonLink>
        </div>
        <p className="hero-disclosure"><CircleCheck size={15} aria-hidden="true"/>Explore uma simulação. Sem cadastro.</p>
        <p className="hero-audience" id="para-sua-loja">Feita para lojas independentes de suplementos da <strong>Grande Vitória.</strong></p>
        <HeroScroll/>
      </div>
      <div className="hero-visual" id="produto">
        <PrismaParticles/>
        <ProductMockup/>
      </div>
    </div>
  </section>;
}
