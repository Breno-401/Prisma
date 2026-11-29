'use client';

import {landingDestinations} from '@/lib/landing-destinations';

import { useLocale } from './locale-provider';

import './final-cta.css';
import { PrismaParticles } from './prisma-particles';
import { ButtonLink } from './ui';
import { CTAComposition } from './vendor/composition/cta/CTAComposition';
import { ArrowUpRight } from 'lucide-react';

export function FinalCTA() {
  const { t } = useLocale();
  return <div className="final-cta-surface"><div className="container"><CTAComposition
    id="comecar"
    className="prisma-final-cta"
    pattern="split"
    title={t('Grandes decisões começam com uma nota fiscal.')}
    description={<p>{t('Entenda seus custos, prepare-se para as mudanças tributárias e descubra quais preços merecem atenção.')}</p>}
    actions={<div><ButtonLink href={landingDestinations.opportunities}>{t("Começar meu diagnóstico")}<ArrowUpRight size={18} aria-hidden="true"/></ButtonLink><p className="cta-note">{t("PRISMA | Enxergue além do preço.")}</p></div>}
    media={<PrismaParticles variant="signature"/>}
  /></div></div>;
}
