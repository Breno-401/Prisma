import { Brand, PrismaMark } from '@/components/brand';
import { ButtonLink } from '@/components/ui';
import { Navigation } from '@/components/navigation';

export default function Home() {
  return <><Navigation/><main className="identity-preview container" id="main-content">
    <div id="inicio"><Brand signature/></div>
    <h1 id="beneficios">Suplementos competitivos.<br/><span>Margens inteligentes.</span></h1>
    <p>Descubra quanto cobrar pelos seus suplementos, compreenda os preços do mercado e tome decisões comerciais que protegem sua rentabilidade.</p>
    <div className="identity-palette" id="como-funciona" aria-label="Paleta Prisma">{['#07152F','#0657F9','#06B6F0','#A5D8FF','#F5F7FB'].map(color=><div key={color}><span style={{background:color}}/><code>{color}</code></div>)}</div>
    <ButtonLink href="#demonstracao">Analisar meus preços</ButtonLink>
    <div id="marca" className="identity-mark"><PrismaMark/></div>
    <section id="para-quem" className="preview-note"><h2>Para quem vive o varejo de suplementos.</h2><p>Lojas independentes de suplementos alimentares da Grande Vitória. Whey protein, creatina, pré-treinos, hipercalóricos, vitaminas, minerais e barras proteicas: decisões comerciais precisam considerar as particularidades de cada produto.</p></section>
    <section id="demonstracao" className="preview-note"><h2>Uma prévia do que vem a seguir.</h2><p>Você está avaliando a base visual e a navbar da PRISMA. A demonstração ilustrativa de precificação de suplementos será implementada na etapa das seções. A análise de produtos ainda não está disponível.</p></section>
  </main></>;
}
