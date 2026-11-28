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
    title={t("O futuro do varejo exige mais do que bons preços.")}
    description={<p>{t("Entenda seus impostos, conheça seus custos e descubra novas oportunidades para sua empresa.")}</p>}
    actions={<div><ButtonLink href="#analise" variant="light">{t("Começar meu diagnóstico")}</ButtonLink><p className="cta-note">{t("PRISMA | Enxergue além do preço.")}</p></div>}
    media={<PrismaParticles variant="convergence"/>}
  /></div></div>;
}
