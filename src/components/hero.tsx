import { Play } from 'lucide-react';
import { ButtonLink } from './ui';
import { PrismaParticles } from './prisma-particles';
import { HeroScroll } from './hero-scroll';
import { HeroComposition } from './vendor/composition/hero/HeroComposition';
import { BackgroundSurface } from './vendor/foundations/backgrounds/BackgroundSurface';
import '../app/landing.css';

export function Hero() {
  return <BackgroundSurface mode="clean" className="hero-surface">
    <HeroComposition
      id="inicio"
      className="prisma-hero container"
      contentClassName="hero-copy"
      mediaClassName="hero-symbol"
      family="split-media"
      eyebrow={<span className="hero-eyebrow">Inteligência de precificação para lojas de suplementos</span>}
      title={<>Precifique seus suplementos com <span>inteligência.</span></>}
      description={<p className="hero-description">Compreenda seus custos, antecipe mudanças tributárias e tome decisões de preço que protegem sua rentabilidade.</p>}
      actions={<><ButtonLink href="#analise">Analisar meus preços</ButtonLink><ButtonLink href="#demonstracao" variant="secondary"><Play size={14} aria-hidden="true"/>Ver demonstração</ButtonLink></>}
      proof={<p className="hero-product-status">Para lojas independentes da Grande Vitória.<br/>Plataforma em desenvolvimento. Explore as simulações.</p>}
      media={<PrismaParticles/>}
      scrollCue={<HeroScroll/>}
    />
  </BackgroundSurface>;
}
