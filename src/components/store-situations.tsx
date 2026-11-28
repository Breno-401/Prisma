'use client';

import { useLocale } from './locale-provider';

import { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';

const situations = [
  {title:'Baixo o preço para acompanhar o concorrente.',body:'Um preço menor pode consumir boa parte do que sobra por unidade. Compare a diferença antes de decidir.',mode:'price'},
  {title:'Escolho o fornecedor pelo preço anunciado.',body:'Frete, condições e custo efetivo podem mudar a comparação. Simule o impacto de negociar a compra.',mode:'purchase'},
  {title:'Uso a mesma margem para todos os produtos.',body:'Produtos com custos e rendimentos diferentes podem pedir estratégias diferentes. Investigue cada resultado.',mode:'price'},
  {title:'Vejo o faturamento, mas não a sobra de cada item.',body:'Uma loja pode vender mais e contribuir menos para pagar suas despesas. Explore o efeito de um desconto.',mode:'discount'},
] as const;
export function StoreSituations() {
  const { t } = useLocale();
  const [active, setActive] = useState(0);
  const current = situations[active];

  return <section className="section-pad situations-section" aria-labelledby="situations-title">
    <div className="container situations-layout">
      <h2 id="situations-title">{t("Onde sua loja pode estar deixando dinheiro na mesa?")}</h2>
      <div>
        <div className="situation-options" role="group" aria-label={t("Situações da sua loja")}>
          {situations.map((item, index) => <button type="button" key={item.title} aria-pressed={active === index} onClick={() => setActive(index)}>
            {active === index ? <ArrowRight size={16} aria-hidden="true"/> : <Plus size={16} aria-hidden="true"/>}
            {t(item.title)}
          </button>)}
        </div>
        <div className="situation-explanation" aria-live="polite">
          <p>{t(current.body)}</p>
          <a href="#analise" onClick={() => window.dispatchEvent(new CustomEvent('prisma-diagnostic-mode', { detail: current.mode }))}>
            {t(" Explorar esta situação no diagnóstico ")}<ArrowRight size={15} aria-hidden="true"/>
          </a>
        </div>
        <p className="fine-print">{t("Situações ilustrativas para reflexão.")}</p>
      </div>
    </div>
  </section>;
}
