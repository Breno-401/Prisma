'use client';

import { useLocale } from './locale-provider';

import './final-cta.css';
import { PrismaParticles } from './prisma-particles';
import { ButtonLink } from './ui';
import { CTAComposition } from './vendor/composition/cta/CTAComposition';

export function FinalCTA() {
  const { t } = useLocale();
  return <div className="final-cta-surface"><div className="container"><CTAComposition
    id="comecar"
    className="prisma-final-cta"
    pattern="split"
    title={t("Enxergue além do preço.")}
    description={<p>{t("Descubra oportunidades que os números da sua loja podem estar escondendo.")}</p>}
    actions={<div><ButtonLink href="#analise" variant="light">{t("Começar meu diagnóstico")}</ButtonLink><p className="cta-note">{t("Explore o diagnóstico ilustrativo.")}</p></div>}
    media={<PrismaParticles variant="convergence"/>}
  /></div></div>;
}
