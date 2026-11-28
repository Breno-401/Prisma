'use client';

import { useState } from 'react';
import Image from 'next/image';
import { supplementComparison } from '@/lib/commercial-scenarios';

const products = supplementComparison();
const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function SupplementValue() {
  const [view, setView] = useState<'package' | 'dose'>('dose');
  const [a,b] = products;
  const rows = [
    ['Peso líquido', `${a.weight} g`, `${b.weight} g`], ['Proteína por porção', '18 g', '24 g'],
    ['Rendimento', '20 doses', '30 doses'], ['Preço por dose', money(a.pricePerServing), money(b.pricePerServing)], ['Custo de compra', money(a.acquisition), money(b.acquisition)], ['Preço por g de proteína', money(a.pricePerProteinGram), money(b.pricePerProteinGram)],
    ['Sobra por venda', money(a.contribution), money(b.contribution)],
  ];
  return <section id="para-sua-loja" className="section-pad merchandise-experience" aria-labelledby="value-title"><div className="container">
    <div className="merchandise-heading"><h2 id="value-title">Nem todo whey de R$ 90<br/>é mais barato que um de <span>R$ 120.</span></h2><p>Sua loja vende suplementos.<br/>Sua análise também precisa entender deles.</p></div>
    <div className="merchandise-showcase" data-particle-quiet><div className="merchandise-verdict"><h3>{view === 'dose' ? 'A embalagem custa mais. A dose custa menos.' : 'A etiqueta mostra só uma parte da história.'}</h3><p>{view === 'dose' ? 'Neste exemplo, o pote B rende 10 doses a mais e custa R$ 0,50 a menos por dose.' : 'Peso, composição e rendimento mudam a comparação. Explore o custo por dose.'}</p><div className="segmented-control" role="group" aria-label="Perspectiva da comparação"><button type="button" aria-pressed={view === 'package'} onClick={() => setView('package')}>Por embalagem</button><button type="button" aria-pressed={view === 'dose'} onClick={() => setView('dose')}>Por dose</button></div></div>
      <div className="merchandise-products" aria-live="polite">{products.map((product,index) => <div className="merchandise-product" key={product.name}><div className={`product-still product-still-${index}`}><Image src="/whey-protein.webp" width={240} height={346} alt={`Embalagem ilustrativa do produto ${index === 0 ? 'A' : 'B'}`} unoptimized/></div><span>{product.name} · {product.weight} g</span><strong>{money(view === 'dose' ? product.pricePerServing : product.price)}</strong><span>{view === 'dose' ? 'por dose' : 'por embalagem'}</span><div className="yield-track" aria-hidden="true"><span style={{width:`${product.servings / 30 * 100}%`}}/></div><p>{product.servings} doses de 30 g <span>· {money(product.price)} o pote</span></p></div>)}</div>
    </div>
    <details className="merchandise-details"><summary>Comparar composição e detalhes do exemplo</summary><table className="comparison-table"><caption>Dois produtos fictícios, com porções de 30 g</caption><thead><tr><th scope="col">O que comparar</th><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody>{rows.map(([label,first,second]) => <tr key={label}><th scope="row">{label}</th><td>{first}</td><td>{second}</td></tr>)}</tbody></table><p>Aquisição: A, R$ 55; B, R$ 78. Taxas de 8% da venda. Sobra antes dos custos fixos, não lucro líquido.</p></details>
    <p className="merchandise-disclaimer">Produtos e embalagens ilustrativos. A comparação econômica não indica superioridade nutricional ou de qualidade.</p>
  </div></section>;
}
