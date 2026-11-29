'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useDemo } from '@/components/plataforma/demo';
import { listarProdutos, tributario } from '@/lib/demo/motor';
import { data, moeda, moedaPrecisa } from '@/lib/formatar';
import { FormularioTributario } from './formulario-tributario';
import { SimuladorReforma } from './simulador-reforma';

const REGIMES = { SIMPLES_NACIONAL: 'Simples Nacional', LUCRO_PRESUMIDO: 'Lucro Presumido', LUCRO_REAL: 'Lucro Real' };

export function ConteudoTributario() {
  const inicial = useSearchParams().get('produto') ?? '';
  return <AnaliseTributaria key={inicial} inicial={inicial}/>;
}

function AnaliseTributaria({ inicial }: { inicial: string }) {
  const { estado } = useDemo();
  const visao = tributario(estado);
  const comCusto = listarProdutos(estado).filter((p) => p.ultimoCustoUnitario != null);
  const [filtro, setFiltro] = useState(comCusto.some((p) => p.id === inicial) ? inicial : '');
  const comparacoes = visao.comparacao.filter((p) => !filtro || p.produtoId === filtro);
  return <>
    <section className="app-int-contexto" aria-label="Contexto da análise tributária">
      <div><span>Regime atual da loja fictícia</span><strong>{REGIMES[visao.regime]}</strong><p>Comparação econômica entre o cenário tradicional e IBS/CBS no regime regular.</p></div>
      <div><span>Informações disponíveis</span><strong>Compras e preços demonstrativos</strong><p>Os custos vêm das notas fictícias; os percentuais são hipóteses configuráveis.</p></div>
      <div><span>Precisa de confirmação</span><strong>Alíquotas e direito ao crédito</strong><p>Não há crédito confirmado nem cálculo fiscal oficial nesta demonstração.</p></div>
    </section>
    <SimuladorReforma key={inicial} inicial={inicial} produtos={comCusto.map(({ id, descricao, precoVenda }) => ({ id, descricao, precoVenda }))}/>
    <details className="app-cartao app-int-detalhes"><summary><span>Configurar hipóteses tributárias</span><span className="app-int-apoio">Créditos, CBS, IBS e parte residual do DAS</span></summary><FormularioTributario parametros={visao.parametros} simples={visao.regime === 'SIMPLES_NACIONAL'}/></details>
    <section aria-labelledby="comparacao-titulo" id="comparacao" className="app-int-historico">
      <span id="comparacao-fornecedores" className="app-int-ancora-legada"/>
      <div className="app-int-secao-topo"><div><h2 id="comparacao-titulo" className="app-titulo-secao">Compare o histórico de fornecedores</h2><p className="app-int-apoio">Última compra de cada fornecedor para o mesmo produto. São valores históricos, sem garantia de oferta atual.</p></div><Link href="/plataforma/fornecedores" className="app-link-acao">Ver fornecedores</Link></div>
      <div className="app-campo app-int-seletor"><label htmlFor="comparacao-produto">Filtrar o produto comparado</label><select id="comparacao-produto" value={filtro} onChange={(e) => setFiltro(e.target.value)}><option value="">Todos os produtos comparáveis</option>{comCusto.map((p) => <option key={p.id} value={p.id}>{p.descricao}</option>)}</select></div>
      {comparacoes.length ? <div className="app-tabela-rolagem" role="region" aria-label="Histórico de fornecedores; role horizontalmente para ver todas as colunas" tabIndex={0}><table className="app-tabela"><thead><tr><th scope="col">Produto</th><th scope="col">Últimas compras por fornecedor</th><th scope="col" className="num">Diferença histórica por unidade</th></tr></thead><tbody>{comparacoes.map((item) => <tr key={item.produtoId}><td>{item.descricao}{item.gtin && <span className="app-suave app-bloco">EAN {item.gtin}</span>}<Link href={`/plataforma/precificacao?produto=${item.produtoId}`} className="app-link-acao app-bloco">Analisar preço</Link></td><td><ol className="app-ofertas">{item.ofertas.map((oferta, i) => <li key={oferta.fornecedorId}><span>{oferta.fornecedor}{i === 0 && <span className="app-selo">Menor custo histórico</span>}{oferta.fornecedorId === item.fornecedorAtualId && <span className="app-selo">Compra mais recente</span>}</span><span className="num">{moedaPrecisa(oferta.custoLiquidoUnitario)}/{oferta.unidade}<span className="app-suave app-bloco">Bruto: {moedaPrecisa(oferta.custoUnitario)}/{oferta.unidade}</span><span className="app-suave app-bloco">{data(oferta.ultimaCompraEm)} · {oferta.quantidade.toLocaleString('pt-BR')} {oferta.unidade}</span></span></li>)}</ol></td><td className="num">{item.economiaUnitaria != null ? <><strong>{moeda(item.economiaUnitaria)}</strong><span className="app-suave app-bloco">{item.economiaPercentual?.toLocaleString('pt-BR')}% abaixo da compra mais recente</span></> : <span className="app-suave">Compra mais recente já tem o menor custo histórico</span>}</td></tr>)}</tbody></table></div> : <div className="app-cartao app-vazio"><h3>Este produto ainda não tem compras comparáveis</h3><p>A comparação precisa de compras do mesmo produto em pelo menos dois fornecedores. Selecione outro produto ou mostre todos.</p><button className="app-icone-botao" type="button" onClick={() => setFiltro('')}>Mostrar todos os comparáveis</button></div>}
      <p className="app-nota-rodape">Custo econômico = custo completo da compra menos créditos configurados como hipótese. Datas e quantidades pertencem a notas fictícias. Prazo, disponibilidade, frete mínimo e qualidade precisam ser avaliados; menor custo histórico não define a melhor compra atual.</p>
    </section>
  </>;
}
