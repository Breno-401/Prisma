import { PrismaMark } from './brand';
import { Reveal } from './vendor/animations/reveal/Reveal';

export function Difference() {
  return <section id="prisma" className="section-pad difference-section" aria-labelledby="difference-title"><div className="container"><Reveal variant="fade"><h2 id="difference-title"><span>Uma calculadora encontra um preço.</span>A Prisma encontra um caminho para que esse preço funcione.</h2></Reveal><p className="difference-copy">Custos, tributos, mercado e percepção de valor, vistos juntos. Para explorar alternativas comerciais que façam sentido para a realidade da sua loja.</p><div className="dimension-flow"><ul>{[['Inteligência','Financeira'],['Inteligência','Tributária'],['Inteligência','De mercado'],['Inteligência','De valor'],['Engenharia','De ofertas']].map(([category,label])=><li key={label}><span>{category}</span><strong>{label}</strong></li>)}</ul><svg viewBox="0 0 1000 180" fill="none" aria-hidden="true">{[100,300,500,700,900].map(x=><path key={x} d={`M${x} 0 V45 Q${x} 95 500 135 V180`} stroke="currentColor" strokeWidth="1.2"/>)}</svg><div className="dimension-mark"><PrismaMark/></div></div></div></section>;
}
