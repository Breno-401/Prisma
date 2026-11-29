'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useDemo } from '@/components/plataforma/demo';
import { analisar, precificacao } from '@/lib/demo/motor';
import { moeda } from '@/lib/formatar';
import type { SituacaoPreco } from '@/lib/tipos-api';
import { CampoMargem } from './campo-margem';
import { FormularioParametros } from './formulario-parametros';
import { Simulador } from './simulador';

const SITUACOES: Record<SituacaoPreco, { rotulo: string; classe: string }> = {
  NA_META: { rotulo: 'Na meta', classe: 'app-selo-ok' },
  ABAIXO_DA_META: { rotulo: 'Abaixo da meta', classe: 'app-selo-alerta' },
  PREJUIZO: { rotulo: 'Resultado negativo', classe: 'app-selo-erro' },
  SEM_PRECO: { rotulo: 'Sem preço', classe: '' },
  SEM_CUSTO: { rotulo: 'Sem custo', classe: '' },
  INVIAVEL: { rotulo: 'Revise os parâmetros', classe: 'app-selo-erro' },
};
const pct = (valor: number | null) => valor == null ? '—' : `${valor.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

export function ConteudoPrecificacao() {
  const busca = useSearchParams();
  const inicial = busca.get('simular') ?? busca.get('produto') ?? '';
  return <AnalisePrecificacao key={inicial} inicial={inicial}/>;
}

function AnalisePrecificacao({ inicial }: { inicial: string }) {
  const { estado } = useDemo();
  const { parametros, percentuais, produtos } = precificacao(estado);
  const comCusto = produtos.filter((produto) => produto.custoUnitario != null);
  const [produtoId, setProdutoId] = useState(comCusto.some((p) => p.id === inicial) ? inicial : comCusto[0]?.id ?? '');
  const produto = comCusto.find((item) => item.id === produtoId);
  const atual = produto?.custoUnitario != null && produto.precoVenda != null && produto.precoVenda > 0 ? analisar(produto.custoUnitario, produto.precoVenda, parametros) : null;
  const base = produto?.precoVenda && produto.precoVenda > 0 ? produto.precoVenda : produto?.precoSugerido;
  const composicao = base && produto?.custoUnitario != null ? analisar(produto.custoUnitario, base, parametros) : null;
  const partes = composicao && base ? [
    { nome: 'Custo do produto', valor: produto!.custoUnitario! / base * 100, classe: 'app-int-custo' },
    { nome: 'Despesas variáveis', valor: percentuais.variaveis - parametros.impostosVenda, classe: 'app-int-variaveis' },
    { nome: 'Impostos sobre a venda', valor: parametros.impostosVenda, classe: 'app-int-impostos' },
    { nome: 'Despesas fixas rateadas', valor: percentuais.fixas, classe: 'app-int-fixas' },
    { nome: 'Resultado estimado', valor: composicao.margemLiquida, classe: 'app-int-resultado' },
  ] : [];

  return <>
    <section className="app-cartao app-int-decisao" aria-labelledby="decisao-preco">
      <div className="app-int-secao-topo"><div><h2 id="decisao-preco">Quanto devo cobrar por este produto?</h2><p>Compare o preço com o custo e a margem que sua loja precisa alcançar.</p></div><Link href="/plataforma/produtos" className="app-link-acao">Editar preços em Produtos</Link></div>
      <div className="app-campo app-int-seletor"><label htmlFor="analise-produto">Produto para analisar</label><select id="analise-produto" value={produtoId} onChange={(e) => setProdutoId(e.target.value)}>{comCusto.map((p) => <option key={p.id} value={p.id}>{p.descricao}</option>)}</select></div>
      {produto ? <>
        <div className="app-int-precos">
          <div><span>Custo de aquisição</span><strong>{moeda(produto.custoBrutoUnitario ?? produto.custoUnitario!)}</strong><small>Custo econômico usado: {moeda(produto.custoUnitario!)}</small></div>
          <div><span>Preço atual</span><strong>{produto.precoVenda != null ? moeda(produto.precoVenda) : 'Não informado'}</strong><small>Por unidade do produto</small></div>
          <div><span>Resultado atual por unidade</span><strong className={atual && atual.lucro < 0 ? 'app-negativo' : ''}>{atual ? moeda(atual.lucro) : 'Não disponível'}</strong><small>Após as despesas fixas rateadas</small></div>
        </div>
        <div className="app-int-resumo">
          <div><span>Margem atual estimada</span><strong className={atual && atual.margemLiquida < 0 ? 'app-negativo' : ''}>{pct(produto.margemLiquida)}</strong></div>
          <div><span>Margem desejada</span><CampoMargem key={`${produto.id}-${parametros.margemDesejada}`} instancia="analise" produtoId={produto.id} descricao={produto.descricao} margem={produto.margemDesejada} propria={produto.margemPropria}/></div>
          <div><span>Contribuição atual por unidade</span><strong className={atual && atual.contribuicao < 0 ? 'app-negativo' : ''}>{atual ? moeda(atual.contribuicao) : 'Informe o preço atual'}</strong></div>
          <div><span>Situação</span><span className={`app-selo ${SITUACOES[produto.situacao].classe}`}>{SITUACOES[produto.situacao].rotulo}</span></div>
        </div>
        <p className="app-int-diagnostico">{produto.situacao === 'NA_META' ? <>Seu preço atual já atende ou supera a margem desejada, considerando os parâmetros configurados. <strong>Uma referência menor não significa que você deve reduzir o preço.</strong></> : produto.situacao === 'PREJUIZO' ? <>O preço atual não cobre o custo e todas as despesas estimadas. <strong>Teste um preço ou reveja o custo de compra antes de oferecer descontos.</strong></> : produto.situacao === 'ABAIXO_DA_META' ? <>A margem atual está abaixo da meta. <strong>Compare a referência com um novo preço e avalie as consequências por venda.</strong></> : produto.situacao === 'SEM_PRECO' ? <>Informe o preço de venda para conhecer o resultado atual. A referência mostra quanto seria necessário para a meta configurada.</> : <>Revise os parâmetros para obter uma referência economicamente válida.</>}</p>
        <p className="app-nota-rodape">Resultado após custo, despesas variáveis e despesas fixas rateadas. O custo econômico considera os créditos configurados como hipótese no Tributário; não representa crédito confirmado.</p>
      </> : <p className="app-mensagem">Importe uma nota de exemplo para analisar um produto com custo registrado.</p>}
      {percentuais.avisos.map((aviso) => <p key={aviso} className="app-mensagem app-mensagem-aviso">{aviso}</p>)}
    </section>

    <Simulador key={produtoId} produtos={comCusto.map(({ id, descricao, precoVenda }) => ({ id, descricao, precoVenda }))} inicial={produtoId} onSelecionar={setProdutoId}/>

    <section className="app-cartao app-composicao app-int-composicao" aria-labelledby="composicao">
      <div><h2 id="composicao">De cada R$ 100 vendidos</h2><p className="app-int-apoio">{base ? `Composição de ${produto?.descricao}, ao preço ${produto?.precoVenda ? 'atual' : 'de referência'} de ${moeda(base)}.` : 'Selecione um produto com preço válido para visualizar a composição.'}</p></div>
      {partes.length > 0 && <><div className="app-barra" aria-hidden="true">{partes.map((p) => <span key={p.nome} className={p.classe} style={{ flexGrow: Math.max(p.valor, 0), flexBasis: 0 }}/>)}</div><dl className="app-legenda">{partes.map((p) => <div key={p.nome}><dt><i className={p.classe}/>{p.nome}</dt><dd className={p.valor < 0 ? 'app-negativo' : ''}>{moeda(p.valor)}</dd></div>)}</dl>{composicao && composicao.lucro < 0 && <p className="app-mensagem app-mensagem-aviso">Custos, despesas e impostos ultrapassam R$ 100. O resultado negativo está indicado na legenda; a barra mostra apenas as saídas.</p>}</>}
      <details className="app-int-metodo">
        <summary>Como calculamos isso?</summary>
        <p className="app-nota-rodape">Dividimos o custo, as despesas, os impostos e o resultado de uma unidade pelo preço analisado e mostramos a proporção em R$ 100. O resultado é o que sobra após o custo e as despesas configuradas. Créditos descontados do custo são hipotéticos e dependem de confirmação fiscal.</p>
        <p className="app-nota-rodape">Preço de referência para a meta = custo econômico ÷ (1 − despesas variáveis − despesas fixas rateadas − margem desejada). Os percentuais entram na fórmula como frações do preço; a soma precisa ficar abaixo de 100%.</p>
      </details>
    </section>

    <details className="app-cartao app-int-detalhes"><summary><span>Quanto sua loja gasta por mês?</span><span className="app-int-apoio">Ajustar despesas, faturamento e margem padrão</span></summary><FormularioParametros parametros={parametros}/></details>

    <section aria-labelledby="precos"><div className="app-int-secao-topo"><div><h2 id="precos" className="app-titulo-secao">Preços e metas por produto</h2><p className="app-int-apoio">Defina uma margem própria ou deixe o campo vazio para usar a meta da loja.</p></div></div>
      <div className="app-tabela-rolagem" role="region" aria-label="Preços por produto; role horizontalmente para ver todas as colunas" tabIndex={0}><table className="app-tabela"><thead><tr><th scope="col">Produto</th><th scope="col" className="num">Custo econômico</th><th scope="col" className="num">Preço atual</th><th scope="col">Margem desejada</th><th scope="col" className="num">Referência para a meta</th><th scope="col" className="num">Margem estimada</th><th scope="col">Situação</th><th scope="col"><span className="app-visualmente-oculto">Ações</span></th></tr></thead><tbody>{comCusto.map((p) => <tr key={p.id}><td>{p.descricao}{p.gtin && <span className="app-suave app-bloco">EAN {p.gtin}</span>}</td><td className="num">{moeda(p.custoUnitario!)}</td><td className="num">{p.precoVenda != null ? moeda(p.precoVenda) : '—'}</td><td><CampoMargem produtoId={p.id} descricao={p.descricao} margem={p.margemDesejada} propria={p.margemPropria}/></td><td className="num"><strong>{p.precoSugerido != null ? moeda(p.precoSugerido) : '—'}</strong></td><td className={`num ${p.margemLiquida != null && p.margemLiquida < 0 ? 'app-negativo' : ''}`}>{pct(p.margemLiquida)}</td><td><span className={`app-selo ${SITUACOES[p.situacao].classe}`}>{SITUACOES[p.situacao].rotulo}</span></td><td><Link href={`/plataforma/precificacao?produto=${p.id}#simulador`} className="app-link-acao">Simular</Link></td></tr>)}</tbody></table></div>
      <p className="app-nota-rodape">A simulação não altera o preço informado. As referências reutilizam os custos das notas e as despesas e metas da loja. Uma referência abaixo do preço atual não indica redução automática.</p>
    </section>
  </>;
}
