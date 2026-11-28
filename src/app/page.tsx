import { AmbientParticles } from '@/components/ambient-particles';
import { Navigation } from '@/components/navigation';
import { Hero } from '@/components/hero';
import { FinancialDemo } from '@/components/financial-demo';
import { TaxSection } from '@/components/tax-section';
import { SectionTransition } from '@/components/vendor/foundations/transitions/SectionTransition';
import { SupplierDemo } from '@/components/supplier-demo';
import { InvisibleLoss } from '@/components/invisible-loss';
import { SupplementValue } from '@/components/supplement-value';
import { HowItWorks } from '@/components/how-it-works';
import { Difference } from '@/components/difference';
import { FinalCTA } from '@/components/final-cta';
import { Footer } from '@/components/footer';

export default function Home() {
  return <><AmbientParticles/><Navigation/><main id="main-content"><Hero/><FinancialDemo/><SectionTransition mode="soft-fade" height="48px" className="tax-chapter-transition"/><TaxSection/><SupplierDemo/><InvisibleLoss/><SupplementValue/><HowItWorks/><Difference/><FinalCTA/></main><Footer/></>;
}
