import { Navigation } from '@/components/navigation';
import { Hero } from '@/components/hero';
import { FinancialDemo } from '@/components/financial-demo';

export default function Home() {
  return <><Navigation/><main id="main-content"><Hero/><FinancialDemo/></main></>;
}
