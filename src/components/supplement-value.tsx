'use client';

import { useLocale } from './locale-provider';

import { useState } from 'react';
import Image from 'next/image';
import { supplementComparison } from '@/lib/commercial-scenarios';

const products = supplementComparison();

export function SupplementValue() {
  const { t, money } = useLocale();
  const [view, setView] = useState<'package' | 'dose'>('dose');
  const [a,b] = products;
  const rows = [
    [t("Peso líquido"), `${a.weight} g`, `${b.weight} g`], [t("Proteína por porção"), '18 g', '24 g'],
    ['Rendimento', t("20 doses"), t("30 doses")], [t("Preço por dose"), money(a.pricePerServing), money(b.pricePerServing)], [t("Custo de compra"), money(a.acquisition), money(b.acquisition)], [t("Preço por g de proteína"), money(a.pricePerProteinGram), money(b.pricePerProteinGram)],
    [t("Sobra por venda"), money(a.contribution), money(b.contribution)],
  ];
  return <section id="para-sua-loja" className="section-pad merchandise-experience" aria-labelledby="value-title"><div className="container">
    <div className="merchandise-heading"><h2 id="value-title">{t("Nem todo whey de R$ 90")}<br/>{t("é mais barato que um de ")}<span>{t("R$ 120.")}</span></h2><p>{t("Sua loja vende suplementos.")}<br/>{t("Sua análise também precisa entender deles.")}</p></div>
    <div className="merchandise-showcase" data-particle-quiet><div className="merchandise-verdict"><h3>{view === 'dose' ? t("A embalagem custa mais. A dose custa menos.") : t("A etiqueta mostra só uma parte da história.")}</h3><p>{view === 'dose' ? t("Neste exemplo, o pote B rende 10 doses a mais e custa R$ 0,50 a menos por dose.") : t("Peso, composição e rendimento mudam a comparação. Explore o custo por dose.")}</p><div className="segmented-control" role="group" aria-label={t("Perspectiva da comparação")}><button type="button" aria-pressed={view === 'package'} onClick={() => setView('package')}>{t("Por embalagem")}</button><button type="button" aria-pressed={view === 'dose'} onClick={() => setView('dose')}>{t("Por dose")}</button></div></div>
      <div className="merchandise-products" aria-live="polite">{products.map((product,index) => <div className="merchandise-product" key={product.name}><div className={`product-still product-still-${index}`}><Image src="/whey-protein.webp" width={240} height={346} alt={t('Embalagem ilustrativa do produto {product}', { product: index === 0 ? 'A' : 'B' })} unoptimized/></div><span>{t(product.name)} · {product.weight} g</span><strong>{money(view === 'dose' ? product.pricePerServing : product.price)}</strong><span>{view === 'dose' ? t("por dose") : t("por embalagem")}</span><div className="yield-track" aria-hidden="true"><span style={{width:`${product.servings / 30 * 100}%`}}/></div><p>{product.servings} {t(" doses de 30 g ")}<span>· {money(product.price)} {t(" o pote")}</span></p></div>)}</div>
    </div>
    <details className="merchandise-details"><summary>{t("Comparar composição e detalhes do exemplo")}</summary><table className="comparison-table"><caption>{t("Dois produtos fictícios, com porções de 30 g")}</caption><thead><tr><th scope="col">{t("O que comparar")}</th><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody>{rows.map(([label,first,second]) => <tr key={label}><th scope="row">{t(label)}</th><td>{t(first)}</td><td>{t(second)}</td></tr>)}</tbody></table><p>{t("Aquisição: A, R$ 55; B, R$ 78. Taxas de 8% da venda. Sobra antes dos custos fixos, não lucro líquido.")}</p></details>
    <p className="merchandise-disclaimer">{t("Produtos e embalagens ilustrativos. A comparação econômica não indica superioridade nutricional ou de qualidade.")}</p>
  </div></section>;
}
