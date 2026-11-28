import { Navigation } from '@/components/navigation';
import { Hero } from '@/components/hero';
import { FinancialDemo } from '@/components/financial-demo';
import { TaxSection } from '@/components/tax-section';
import { SectionTransition } from '@/components/vendor/foundations/transitions/SectionTransition';
import { SupplierDemo } from '@/components/supplier-demo';
import { InvisibleLoss } from '@/components/invisible-loss';

export default function Home() {
  return <><Navigation/><main id="main-content"><Hero/><FinancialDemo/><SectionTransition mode="soft-fade" height="48px" className="tax-chapter-transition"/><TaxSection/><SupplierDemo/><InvisibleLoss/></main></>;
}
