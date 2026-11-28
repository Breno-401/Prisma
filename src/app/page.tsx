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

import './art-direction.css';
import './tax-product.css';
import './commercial-sections.css';
import './refinement.css';

export default function Home() {
  return <><AmbientParticles/><Navigation/><main id="main-content"><Hero/><ReformTimeline/><InvoiceExperience/><TaxSection/><FinancialDemo/><OpportunityMonitor/><HowItWorks/><CommercialPlans/><RetailScope/><PrismaFAQ/><FinalCTA/></main><Footer/></>;
}
