'use client';

import { useLocale } from './locale-provider';

import { Play } from 'lucide-react';
import { ButtonLink } from './ui';
import { PrismaParticles } from './prisma-particles';
import { HeroScroll } from './hero-scroll';
import { HeroComposition } from './vendor/composition/hero/HeroComposition';
import { BackgroundSurface } from './vendor/foundations/backgrounds/BackgroundSurface';
import '../app/landing.css';

export function Hero() {
  const { t } = useLocale();
  return <BackgroundSurface mode="clean" className="hero-surface">
    <HeroComposition
      id="inicio"
      className="prisma-hero container"
      contentClassName="hero-copy"
      mediaClassName="hero-symbol"
      family="split-media"
      eyebrow={<span className="hero-eyebrow">{t("INTELIGÊNCIA DE PRECIFICAÇÃO PARA LOJAS DE SUPLEMENTOS")}</span>}
      title={<>{t("Quanto dinheiro sua loja está ")}<span>{t("deixando na mesa?")}</span></>}
      description={<p className="hero-description">{t("Descubra oportunidades escondidas nos seus preços, produtos e fornecedores. Tome decisões que fazem cada venda valer mais.")}</p>}
      actions={<><ButtonLink href="#analise">{t("Descobrir minhas oportunidades")}</ButtonLink><ButtonLink href="#demonstracao" variant="secondary"><Play size={14} aria-hidden="true"/>{t("Ver demonstração")}</ButtonLink></>}
      proof={<p className="hero-product-status">{t("Lojas independentes de suplementos · Grande Vitória.")}<br/>{t("Plataforma em desenvolvimento.")}</p>}
      media={<PrismaParticles/>}
      scrollCue={<HeroScroll/>}
    />
  </BackgroundSurface>;
}
