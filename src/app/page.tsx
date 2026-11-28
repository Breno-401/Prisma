import { AmbientParticles } from '@/components/ambient-particles';
import { Navigation } from '@/components/navigation';
import { Hero } from '@/components/hero';
import { FinancialDemo } from '@/components/financial-demo';
import { TaxSection } from '@/components/tax-section';
import { SupplementValue } from '@/components/supplement-value';
import { StoreSituations } from '@/components/store-situations';
import { HowItWorks } from '@/components/how-it-works';
import { Mechanism } from '@/components/mechanism';
import { FinalCTA } from '@/components/final-cta';
import { Footer } from '@/components/footer';

import './art-direction.css';

export default function Home() {
  return <><AmbientParticles/><Navigation/><main id="main-content"><Hero/><StoreSituations/><FinancialDemo/><Mechanism/><TaxSection/><div className="specialization-moment"><SupplementValue/><HowItWorks/></div><FinalCTA/></main><Footer/></>;
}
