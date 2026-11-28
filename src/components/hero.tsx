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
      eyebrow={<span className="hero-eyebrow">{t("INTELIGÊNCIA TRIBUTÁRIA E PRECIFICAÇÃO PARA O VAREJO")}</span>}
      title={<>{t("Os impostos mudam. ")}<span>{t("Sua rentabilidade não precisa diminuir.")}</span></>}
      description={<p className="hero-description">{t("Transforme suas notas fiscais em inteligência de precificação. Entenda seus custos, avalie o impacto da Reforma Tributária e tome decisões comerciais com mais segurança.")}</p>}
      actions={<><ButtonLink href="#prisma">{t("Analisar minhas notas fiscais")}</ButtonLink><ButtonLink href="#como-funciona" variant="secondary"><Play size={14} aria-hidden="true"/>{t("Entender como funciona")}</ButtonLink></>}
      proof={<p className="hero-product-status">{t("Micro e pequenos varejistas brasileiros.")}<br/>{t("Plataforma em desenvolvimento.")}</p>}
      media={<PrismaParticles/>}
      scrollCue={<HeroScroll/>}
    />
  </BackgroundSurface>;
}
