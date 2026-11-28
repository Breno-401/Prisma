import { AmbientParticles } from '@/components/ambient-particles';
import { Navigation } from '@/components/navigation';
import { Hero } from '@/components/hero';
import { FinancialDemo } from '@/components/financial-demo';
import { TaxSection } from '@/components/tax-section';
import { SupplierDemo } from '@/components/supplier-demo';
import { SupplementValue } from '@/components/supplement-value';
import { HowItWorks } from '@/components/how-it-works';
import { Mechanism } from '@/components/mechanism';
import { FinalCTA } from '@/components/final-cta';
import { Footer } from '@/components/footer';

import './art-direction.css';

export default function Home() {
  return <><AmbientParticles/><Navigation/><main id="main-content"><Hero/><FinancialDemo/><Mechanism/><TaxSection/><SupplierDemo/><SupplementValue/><HowItWorks/><FinalCTA/></main><Footer/></>;
}
