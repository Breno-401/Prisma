import { ProcessSequence } from './vendor/composition/process/ProcessSequence';

export function HowItWorks() {
  return <div className="section-pad process-section"><div className="container"><ProcessSequence
    id="como-funciona"
    className="prisma-process"
    pattern="responsive-horizontal"
    title="Da nota fiscal à estratégia comercial."
    description={<p>Uma jornada proposta para transformar informação em decisões compreensíveis, mesmo sem formação financeira.</p>}
    items={[
      {id:'importar',title:'Importe suas notas fiscais.',description:'Comece com os documentos de compra da sua loja.'},
      {id:'identificar',title:'Entenda produtos, custos e tributos.',description:'Organize o que entra no custo efetivo de cada item.'},
      {id:'comparar',title:'Compare o mercado.',description:'Considere fontes, datas e condições de produtos equivalentes.'},
      {id:'simular',title:'Simule suas estratégias.',description:'Explore preços, fornecedores e ofertas antes de decidir.'},
      {id:'decidir',title:'Decida com fundamento.',description:'Receba orientações baseadas nos resultados calculados.'},
    ]}
    closingStatement={<p className="fine-print">Jornada conceitual. Importação de notas e consultoria automatizada ainda não estão operacionais nesta landing page.</p>}
  /></div></div>;
}
