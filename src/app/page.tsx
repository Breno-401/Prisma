import { Brand, PrismaMark } from '@/components/brand';
import { ButtonLink } from '@/components/ui';
import { Navigation } from '@/components/navigation';

export default function Home() {
  return <><Navigation/><main className="identity-preview container" id="main-content">
    <div id="inicio"><Brand signature/></div>
    <h1 id="beneficios">Seu trabalho tem valor.<br/><span>Seu preço precisa refletir isso.</span></h1>
    <p>Inteligência, precisão e clareza para enxergar além do preço.</p>
    <div className="identity-palette" id="como-funciona" aria-label="Paleta Prisma">{['#07152F','#0657F9','#06B6F0','#A5D8FF','#F5F7FB'].map(color=><div key={color}><span style={{background:color}}/><code>{color}</code></div>)}</div>
    <ButtonLink href="#marca">Conheça a identidade</ButtonLink>
    <div id="marca" className="identity-mark"><PrismaMark/></div>
    <section id="para-quem" className="preview-note"><h2>Uma base para enxergar além.</h2><p>Identidade e navegação em desenvolvimento. A apresentação dos profissionais será implementada na etapa das demais seções.</p></section>
    <section id="demonstracao" className="preview-note"><h2>Demonstração na próxima etapa.</h2><p>Esta é a prévia da identidade visual e da navbar. A simulação ilustrativa de precificação será integrada durante o desenvolvimento das seções.</p></section>
  </main></>;
}
