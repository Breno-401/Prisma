'use client';

import {landingDestinations} from '@/lib/landing-destinations';

import { useLocale } from './locale-provider';

import { Play } from 'lucide-react';
import { ButtonLink } from './ui';
import { PrismaParticles } from './prisma-particles';
import { HeroScroll } from './hero-scroll';
import { HeroComposition } from './vendor/composition/hero/HeroComposition';
import { BackgroundSurface } from './vendor/foundations/backgrounds/BackgroundSurface';
import '../app/landing.css';
import './commercial-refinement.css';
import './hero-desktop.css';

export function Hero() {
  const { t } = useLocale();
  return <BackgroundSurface mode="clean" className="hero-surface">
    <HeroComposition
      id="inicio"
      className="prisma-hero container"
      contentClassName="hero-copy"
      mediaClassName="hero-symbol"
      family="split-media"
      eyebrow={<span className="hero-eyebrow">{t("INTELIGÊNCIA TRIBUTÁRIA E PRECIFICAÇÃO PARA O VAREJO")}</span>}
      title={<>{t('Quanto dinheiro sua loja está ')}<span>{t('deixando na mesa?')}</span></>}
      description={<div className="hero-message"><p className="hero-subtitle">{t('Sua nota fiscal sabe mais sobre seu negócio do que você imagina.')}</p><p className="hero-description">{t('Transforme custos, impostos e informações de mercado em decisões que podem melhorar a rentabilidade da sua empresa.')}</p></div>}
      actions={<><ButtonLink href={landingDestinations.opportunities}>{t('Descobrir minhas oportunidades')}</ButtonLink><ButtonLink href="#demonstracao" variant="secondary"><Play size={14} aria-hidden="true"/>{t('Ver demonstração')}</ButtonLink></>}
      proof={<p className="hero-product-status"><strong>{t('Enxergue além do preço.')}</strong><br/>{t('Plataforma em desenvolvimento.')}</p>}
      media={<PrismaParticles/>}
      scrollCue={<HeroScroll/>}
    />
  </BackgroundSurface>;
}
