'use client';
import { useState } from 'react';
import { Shirt } from 'lucide-react';
import { investedCapital } from '@/lib/commercial-scenarios';

export function IdleCapital() {
  const [quantity,setQuantity]=useState('50');
  const [cost,setCost]=useState('60');
  const result=investedCapital(quantity.trim()===''?NaN:Number(quantity),cost.trim()===''?NaN:Number(cost));
  return <section className="section-pad capital-section" id="capital" aria-labelledby="capital-title"><div className="container capital-layout"><div><h2 id="capital-title">Quanto dinheiro está parado nas suas araras?</h2><p>Peças ainda não vendidas representam capital investido. Enxergar esse valor ajuda a planejar a próxima compra ou promoção.</p><details><summary>O que vale investigar antes de decidir?</summary><p>Compras mal planejadas, frete esquecido e descontos sem simulação podem comprometer o resultado. Estoque parado é capital comprometido, não necessariamente prejuízo já realizado.</p></details></div><div className="capital-simulator" data-particle-quiet><div className="capital-hangers" aria-hidden="true">{[1,2,3,4,5].map(i=><Shirt key={i} strokeWidth={1}/>)}</div><span>Simulação ilustrativa · capital em mercadorias</span><output aria-live="polite">{result===null?'—':result.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</output><p>Investido nas peças que ainda estão na loja.<br/><strong>Esse valor não é dinheiro perdido.</strong></p><div className="capital-fields"><label htmlFor="capital-quantity">Peças não vendidas<input id="capital-quantity" type="number" inputMode="numeric" min="0" max="1000000" step="1" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label><label htmlFor="capital-cost">Custo de compra por peça (R$)<input id="capital-cost" type="number" inputMode="decimal" min="0" max="1000000" step="0.01" value={cost} onChange={e=>setCost(e.target.value)}/></label></div>{result===null&&<p role="alert">Use uma quantidade inteira e custos de 0 a 1.000.000.</p>}</div></div></section>;
}
