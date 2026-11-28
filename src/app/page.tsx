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

import './art-direction.css';
import './tax-product.css';
import './commercial-sections.css';
import './refinement.css';

export default function Home() {
  return <LandingMotion><AmbientParticles/><Navigation/><main id="main-content"><Hero/><ReformTimeline/><InvoiceExperience/><TaxSection/><SectionTransition mode="soft-fade" height="0px" className="landing-surface-seam"/><FinancialDemo/><OpportunityMonitor/><HowItWorks/><LandingROI/><CommercialPlans/><RetailScope/><PrismaFAQ/><FinalCTA/></main><Footer/></LandingMotion>;
}
