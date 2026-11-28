import Image from 'next/image';
import { ProcessSequence } from './vendor/composition/process/ProcessSequence';
import { Reveal } from './vendor/animations/reveal/Reveal';

export function CollectionCycle() {
  return <section id="para-sua-loja" className="section-pad collection-cycle" aria-labelledby="collection-title"><div className="container"><div className="moment-heading"><h2 id="collection-title">Sua roupa não tem prazo de validade.<br/><span>Seu estoque tem.</span></h2><p>Da chegada da coleção à última peça vendida. O contexto muda; suas decisões de preço também podem mudar.</p></div><div className="collection-layout"><Reveal variant="fade"><figure><Image src="/colecao.webp" width={1100} height={1650} alt="Peças de vestuário organizadas em uma arara" unoptimized/><figcaption>Estação, tendência e interesse variam. Não existe um prazo universal para liquidar uma coleção.</figcaption></figure></Reveal><ProcessSequence className="collection-timeline" pattern="responsive-horizontal" title="O ciclo comercial de uma coleção" items={[
    {id:'chegada',title:'A coleção chega.',description:'O capital é investido nas peças. Comece entendendo o custo real da compra.'},
    {id:'comercializacao',title:'As peças entram em venda.',description:'Compare preços e acompanhe o resultado econômico de cada decisão.'},
    {id:'estacao',title:'A estação e as tendências mudam.',description:'A relevância comercial de uma coleção pode mudar com o contexto.'},
    {id:'interesse',title:'O interesse pode diminuir.',description:'Peças ainda não vendidas mantêm capital comprometido, sem significar uma perda já realizada.'},
    {id:'liquidacao',title:'A liquidação entra no plano.',description:'Um desconto pode recuperar capital e reduzir a exposição à desvalorização. Simule antes de decidir.'},
  ]}/></div></div></section>;
}
