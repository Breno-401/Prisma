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
      eyebrow={<span className="hero-eyebrow">INTELIGÊNCIA DE PRECIFICAÇÃO PARA O VAREJO DE MODA</span>}
      title={<>Preços competitivos. Estoque em movimento. <span>Margens protegidas.</span></>}
      description={<p className="hero-description">Descubra quanto cobrar pelas suas peças, planeje descontos e transforme suas coleções em resultados.</p>}
      actions={<><ButtonLink href="#analise">Analisar meus preços</ButtonLink><ButtonLink href="#demonstracao" variant="secondary"><Play size={14} aria-hidden="true"/>Ver demonstração</ButtonLink></>}
      proof={<p className="hero-product-status">Vestuário e acessórios · Grande Vitória.<br/>Público em validação. Plataforma em desenvolvimento.</p>}
      media={<PrismaParticles/>}
      scrollCue={<HeroScroll/>}
    />
  </BackgroundSurface>;
}
