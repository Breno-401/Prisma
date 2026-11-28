const losses = [
  ['Custos ignorados','Frete, taxas de pagamento e outras despesas da venda precisam entrar na conta antes de definir o preço.'],
  ['Margens inadequadas','Um produto pode vender bem e contribuir pouco para sustentar a operação. Faturamento e contribuição contam histórias diferentes.'],
  ['Descontos mal calculados','Reduzir o preço sem simular a contribuição pode exigir um volume de vendas difícil de alcançar.'],
  ['Fornecedor escolhido só pela etiqueta','Condições comerciais, frete e o tratamento tributário podem alterar a leitura do custo de aquisição.'],
  ['Produtos com baixa rentabilidade','O resultado de cada produto ajuda a revelar onde vale investigar oportunidades de contribuição.'],
  ['Validade e giro de estoque','Uma oferta para um lote próximo do vencimento precisa considerar seus limites financeiros e a demanda possível.'],
];

export function InvisibleLoss() {
  return <section className="section-pad loss-section" aria-labelledby="loss-title"><div className="container loss-layout"><div><p className="section-eyebrow">Prejuízo invisível</p><h2 id="loss-title">Você sabe quanto vende.<br/><span>Mas sabe quanto deixa de ganhar?</span></h2><p>Nem toda oportunidade perdida aparece no caixa. A proposta é ajudar você a investigar o que está por trás de cada preço.</p><p className="fine-print">Custos e contribuições podem ser calculados. Oportunidades de venda dependem do comportamento real da demanda.</p></div><div className="loss-list">{losses.map(([title,description],index)=><details key={title} open={index===0}><summary>{title}<span aria-hidden="true"/></summary><p>{description}</p></details>)}</div></div></section>;
}
