import { ProcessSequence } from './vendor/composition/process/ProcessSequence';

export function HowItWorks() {
  return <div className="journey-moment"><div className="container"><ProcessSequence id="como-funciona" className="prisma-process" pattern="responsive-horizontal" title="Da compra à decisão. Sem complicar." items={[
    {id:'importar',title:'Importe suas compras.',description:'Comece pelas notas dos seus fornecedores.'},
    {id:'entender',title:'Entenda custos e mercado.',description:'Veja o que pesa no preço de cada produto.'},
    {id:'decidir',title:'Tome melhores decisões.',description:'Compare alternativas antes de mudar seu preço.'},
  ]} closingStatement={<p className="fine-print">Jornada proposta. Importação de notas e orientação automatizada ainda não estão operacionais.</p>}/></div></div>;
}
