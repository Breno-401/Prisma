import { ProcessSequence } from './vendor/composition/process/ProcessSequence';
export function HowItWorks() {
  return <div className="journey-moment"><div className="container"><p className="journey-difference">Uma calculadora encontra um preço. <strong>A Prisma encontra um caminho para que esse preço funcione.</strong></p><ProcessSequence id="como-funciona" className="prisma-process" pattern="responsive-horizontal" title="Da chegada da coleção à última peça vendida." items={[
    {id:'custos',title:'Entenda seus custos.',description:'Importe suas notas fiscais e compreenda quanto suas mercadorias realmente custam.'},
    {id:'precos',title:'Planeje seus preços.',description:'Defina preços sustentáveis e compare estratégias comerciais.'},
    {id:'colecoes',title:'Conduza suas coleções.',description:'Simule promoções, planeje liquidações e avalie decisões de rentabilidade.'},
  ]} closingStatement={<p className="fine-print">Jornada proposta. Importação de notas e orientação automatizada ainda não estão operacionais. A Prisma é inteligência para decisões de preço, não um ERP ou sistema completo de estoque.</p>}/></div></div>;
}
