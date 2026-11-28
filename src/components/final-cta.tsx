import './final-cta.css';
import { PrismaParticles } from './prisma-particles';
import { ButtonLink } from './ui';
import { CTAComposition } from './vendor/composition/cta/CTAComposition';

export function FinalCTA() {
  return <div className="final-cta-surface"><div className="container"><CTAComposition
    id="comecar"
    className="prisma-final-cta"
    pattern="split"
    title="Enxergue além do preço."
    description={<p>Transforme custos, tributos e informações de mercado em decisões que fortalecem sua loja.</p>}
    actions={<div><ButtonLink href="#analise" variant="light">Começar meu diagnóstico</ButtonLink><p className="cta-note">Explore o diagnóstico ilustrativo.</p></div>}
    media={<PrismaParticles variant="convergence"/>}
  /></div></div>;
}
