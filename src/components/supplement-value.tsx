'use client';

import { useState } from 'react';
import { supplementComparison } from '@/lib/commercial-scenarios';

const products=supplementComparison();
const money=(value:number)=>value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});

export function SupplementValue() {
  const [view,setView]=useState<'package'|'yield'>('package');
  const [a,b]=products;
  const rows:[string,string,string][]=[['Preço da embalagem',money(a.price),money(b.price)],['Peso líquido',`${a.weight} g`,`${b.weight} g`],['Porção do exemplo','30 g','30 g'],['Proteína por porção',`${a.proteinPerServing} g`,`${b.proteinPerServing} g`],['Rendimento',`${a.servings} doses`,`${b.servings} doses`],['Custo por dose',money(a.pricePerServing),money(b.pricePerServing)],['Custo por g de proteína',money(a.pricePerProteinGram),money(b.pricePerProteinGram)],['Contribuição unitária',money(a.contribution),money(b.contribution)]];
  return <section id="para-sua-loja" className="section-pad value-section" aria-labelledby="value-title"><div className="container">
    <div className="section-intro"><h2 id="value-title">Nem todo whey de R$ 90 é mais barato que um de <span>R$ 120.</span></h2><p>Quantidade, composição e rendimento mudam a leitura do preço. A análise econômica precisa enxergar essas diferenças.</p></div>
    <div className="value-comparison"><div className="value-story"><span className="small-label">Suplementação tem suas particularidades.</span><div className="segmented-control" role="group" aria-label="Perspectiva da comparação"><button type="button" aria-pressed={view==='package'} onClick={()=>setView('package')}>Por embalagem</button><button type="button" aria-pressed={view==='yield'} onClick={()=>setView('yield')}>Por rendimento</button></div><div className="value-readout" aria-live="polite"><p>{view==='package'?'O menor preço na etiqueta.':'O custo muda quando a unidade muda.'}</p><div><span>Produto A<strong>{money(view==='package'?a.price:a.pricePerProteinGram)}</strong></span><span>Produto B<strong>{money(view==='package'?b.price:b.pricePerProteinGram)}</strong></span></div><p>{view==='package'?'Duas embalagens com preços diferentes não contam toda a história.':'Por grama de proteína no exemplo, o produto B custa menos. Isso não estabelece superioridade nutricional ou de qualidade.'}</p></div><p className="fine-print">Produtos fictícios. Não são recomendações nutricionais. Composição, rendimento e custos servem apenas à demonstração econômica.</p></div>
    <div className="value-table-wrap"><table className="comparison-table"><caption>Simulação ilustrativa de dois produtos fictícios</caption><thead><tr><th scope="col">O que comparar</th><th scope="col">Produto A</th><th scope="col">Produto B</th></tr></thead><tbody>{rows.map(([label,first,second],index)=><tr key={label} className={(view==='yield'&&index===6)||(view==='package'&&index===0)?'active-row':undefined}><th scope="row">{label}</th><td>{first}</td><td>{second}</td></tr>)}</tbody></table><p className="fine-print">Hipóteses de aquisição: A, R$ 55; B, R$ 78. Despesas variáveis: 8% da venda. Contribuições antes dos custos fixos; não são lucro líquido.</p></div></div>
  </div></section>;
}
