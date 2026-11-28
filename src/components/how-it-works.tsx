import { ProcessSequence } from './vendor/composition/process/ProcessSequence';
export function HowItWorks() {
  return <div className="journey-moment"><div className="container"><p className="journey-difference">Uma calculadora encontra um preço. <strong>A Prisma encontra um caminho para que esse preço funcione.</strong></p><ProcessSequence id="como-funciona" className="prisma-process" pattern="responsive-horizontal" title="Enxergue oportunidades. Decida com fundamento." items={[
    {id:'custos',title:'Entenda seus custos.',description:'Importe suas compras e compreenda quanto cada produto realmente custa.'},
    {id:'precos',title:'Conheça seu mercado.',description:'Compare fornecedores, produtos e condições comerciais.'},
    {id:'estrategia',title:'Precifique com estratégia.',description:'Simule preços, descontos e ofertas antes de tomar decisões.'},
  ]} closingStatement={<p className="fine-print">Jornada proposta. Importação de notas e orientação automatizada ainda não estão operacionais. A Prisma é inteligência para decisões de preço, não um ERP ou sistema completo de estoque.</p>}/></div></div>;
}
