import { LandingPrivacy } from '@/components/privacy-note';
import { AmbientParticles } from '@/components/ambient-particles';
import { Navigation } from '@/components/navigation';
import { Hero } from '@/components/hero';
import { FinancialDemo } from '@/components/financial-demo';
import { TaxSection } from '@/components/tax-section';
import { HowItWorks } from '@/components/how-it-works';
import { ReformTimeline, InvoiceExperience, OpportunityMonitor } from '@/components/tax-product-sections';
import { CommercialPlans, RetailScope, PrismaFAQ } from '@/components/commercial-sections';
import { FinalCTA } from '@/components/final-cta';
import { Footer } from '@/components/footer';
import { LandingROI } from '@/components/landing-roi';
import { LandingMotion } from '@/components/landing-motion';
import { SectionTransition } from '@/components/vendor/foundations/transitions/SectionTransition';
import type { Metadata } from 'next';

import './art-direction.css';
import './tax-product.css';
import './commercial-sections.css';
import './refinement.css';

export const metadata: Metadata = {
  title: 'PRISMA | Inteligência tributária e precificação para o varejo',
  description: 'Quanto dinheiro sua loja está deixando na mesa? Transforme custos, impostos e informações de mercado em decisões que podem melhorar a rentabilidade da sua empresa.',
  openGraph: {
    title: 'PRISMA | Enxergue além do preço',
    description: 'Sua nota fiscal sabe mais sobre seu negócio do que você imagina. Explore demonstrações de inteligência tributária, compras, preços e retorno econômico.',
    locale: 'pt_BR', type: 'website',
  },
};

export default function Home() {
  return <LandingMotion><LandingPrivacy><AmbientParticles/><Navigation/><main id="main-content"><Hero/><ReformTimeline/><InvoiceExperience/><TaxSection/><SectionTransition mode="soft-fade" height="0px" className="landing-surface-seam"/><FinancialDemo/><OpportunityMonitor/><HowItWorks/><LandingROI/><CommercialPlans/><RetailScope/><PrismaFAQ/><FinalCTA/></main><Footer/></LandingPrivacy></LandingMotion>;
}
