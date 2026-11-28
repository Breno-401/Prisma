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
      title={<>Saiba quanto realmente <span>sobra em cada venda.</span></>}
      description={<p className="hero-description">Inteligência de precificação para sua loja de suplementos. Compare custos, preços e fornecedores antes de decidir quanto cobrar.</p>}
      actions={<><ButtonLink href="#analise">Analisar meus preços</ButtonLink><ButtonLink href="#demonstracao" variant="secondary"><Play size={14} aria-hidden="true"/>Ver demonstração</ButtonLink></>}
      proof={<p className="hero-product-status">Para lojas independentes da Grande Vitória.<br/>Plataforma em desenvolvimento.</p>}
      media={<PrismaParticles/>}
      scrollCue={<HeroScroll/>}
    />
  </BackgroundSurface>;
}
