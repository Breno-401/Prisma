import { Brand, PrismaMark } from '@/components/brand';
import { ButtonLink } from '@/components/ui';

export default function Home() {
  return <main className="identity-preview container" id="main-content">
    <Brand signature/>
    <h1>Seu trabalho tem valor.<br/><span>Seu preço precisa refletir isso.</span></h1>
    <p>Inteligência, precisão e clareza para enxergar além do preço.</p>
    <div className="identity-palette" aria-label="Paleta Prisma">{['#07152F','#0657F9','#06B6F0','#A5D8FF','#F5F7FB'].map(color=><div key={color}><span style={{background:color}}/><code>{color}</code></div>)}</div>
    <ButtonLink href="#marca">Conheça a identidade</ButtonLink>
    <div id="marca" className="identity-mark"><PrismaMark/></div>
  </main>;
}
