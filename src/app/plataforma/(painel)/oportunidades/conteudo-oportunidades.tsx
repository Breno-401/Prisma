'use client';

import {useState} from 'react';
import Link from 'next/link';
import {useSearchParams} from 'next/navigation';
import {TrendingDown,Truck,Target,FileQuestion,ArrowRight,ArrowUpRight,Lightbulb} from 'lucide-react';
import {GradeIndicadores,Indicador} from '@/components/plataforma/indicadores';
import {useDemo} from '@/components/plataforma/demo';
import {listarProdutos,oportunidades,tributario} from '@/lib/demo/motor';
import {destinoOportunidade,ordenarOportunidades,resumirOportunidades} from '@/lib/demo/inteligencia';
import {monitorarCustos} from '@/lib/demo/monitor';
import {InsightCard} from '@/components/plataforma/insight-card';
import {InsightAlteracaoCusto} from '@/components/plataforma/monitor-prisma';
import {data,moeda,numero} from '@/lib/formatar';
import styles from '@/components/plataforma/intelligence-round.module.css';

export function ConteudoOportunidades(){const busca=useSearchParams();return <Analise key={busca.toString()} categoriaInicial={busca.get('categoria')??'todos'} produtoInicial={busca.get('produto')}/>;}
function Analise({categoriaInicial,produtoInicial}:{categoriaInicial:string;produtoInicial:string|null}){
 const {estado}=useDemo();
 const painel=oportunidades(estado),resumo=resumirOportunidades(painel),comparacoes=tributario(estado).comparacao;
 const [filtro,setFiltro]=useState(['todos','PREJUIZO','MARGEM_ABAIXO_DA_META','FORNECEDOR_MAIS_BARATO','incompletas','custos'].includes(categoriaInicial)?categoriaInicial:'todos');
 const [produto,setProduto]=useState(produtoInicial);
 const incompletos=listarProdutos(estado).filter(p=>p.precoVenda==null||p.ultimoCustoUnitario==null);
 const alteracoes=monitorarCustos(estado).filter(a=>!produto||a.produtoId===produto);
 const filtradas=ordenarOportunidades(painel.oportunidades).filter(o=>(!produto||o.produtoId===produto)&&(filtro==='todos'||o.tipo===filtro));
 return <>
  <GradeIndicadores rotulo="Resumo das oportunidades">
   <Indicador icone={Lightbulb} rotulo="Oportunidades" valor={resumo.quantidade} apoio="De margem e de compra"/>
   <Indicador icone={Target} rotulo="Diferença para a meta" valor={moeda(resumo.potencialPrecos)} apoio="Lucro que falta para a margem desejada" tom={resumo.potencialPrecos>0?'atencao':undefined}/>
   <Indicador icone={Truck} rotulo="Diferença de compra" valor={moeda(resumo.potencialCompras)} apoio="Compras mais baratas no histórico"/>
   <Indicador icone={ArrowUpRight} rotulo="Alterações de custo" valor={monitorarCustos(estado).length} apoio="Entre as duas últimas compras"/>
  </GradeIndicadores>
  <details className={styles.method}><summary>Entenda os valores e evite somar efeitos sobrepostos</summary><div><p>{resumo.sobreposicao?'Há produtos nos dois grupos; os potenciais não podem ser somados.':'Neste cenário, os dois grupos envolvem produtos distintos.'} A diferença para a meta inclui o resultado desejado, não apenas o prejuízo. As comparações usam lotes de referência, não vendas comprovadas.</p><p>As alterações do Monitor podem envolver os mesmos produtos e não são acrescentadas ao potencial de margem e compra.</p></div></details>
  <div className={styles.toolbar}><div className="app-filtros" role="group" aria-label="Filtrar oportunidades">{[{id:'todos',texto:'Todas'},{id:'PREJUIZO',texto:'Resultado negativo'},{id:'MARGEM_ABAIXO_DA_META',texto:'Abaixo da meta'},{id:'FORNECEDOR_MAIS_BARATO',texto:'Compras'},{id:'custos',texto:`Alterações de custo (${monitorarCustos(estado).length})`},{id:'incompletas',texto:`Dados incompletos (${incompletos.length})`}].map(f=><button key={f.id} type="button" aria-pressed={filtro===f.id} onClick={()=>setFiltro(f.id)}>{f.texto}</button>)}</div></div>
  {produto&&<div className={styles.selection}>Produto da análise selecionado.<button className="app-icone-botao" type="button" onClick={()=>setProduto(null)}>Mostrar todos</button></div>}
  {filtro!=='incompletas'&&filtro!=='custos'&&<ol className={`${styles.insights} app-op-lista`} aria-label="Oportunidades para avaliar">{filtradas.map(o=>{
   const compra=o.tipo==='FORNECEDOR_MAIS_BARATO',negativo=o.tipo==='PREJUIZO';const comparacao=comparacoes.find(c=>c.produtoId===o.produtoId);
   const perda=Math.abs(o.lucroUnitario??0)*(o.quantidadeReferencia??1);
   return <li key={`${o.tipo}-${o.produtoId}`}><InsightCard categoria={compra?'Oportunidade de compra':negativo?'Resultado negativo':'Margem abaixo da meta'} icone={compra?Truck:negativo?TrendingDown:Target} tom={negativo?'danger':compra?'info':'warning'} titulo={o.descricao} resumo={compra?<p>A compra mais recente custou <strong>{moeda(o.custoAtual!)} por unidade</strong>. Há uma referência histórica de <strong>{moeda(o.custoMelhor!)}</strong> em {o.fornecedorMelhor}. Confira se as condições ainda estão disponíveis.</p>:negativo?<p>Ao preço de {moeda(o.precoVenda!)}, cada unidade tem resultado estimado de <strong>{moeda(o.lucroUnitario??0)}</strong> após as despesas configuradas. Avalie preço ou custo para proteger a margem.</p>:<p>A margem estimada é <strong>{numero(o.margemLiquida??0)}%</strong>, abaixo da meta de {numero(o.margemDesejada??0)}%. A referência para essa meta é {moeda(o.precoSugerido??0)}; avalie também demanda e mercado.</p>} impacto={moeda(negativo?perda:o.impactoLote??o.impactoUnitario)} baseImpacto={negativo?`resultado negativo estimado ${o.quantidadeReferencia!=null?'no lote de referência':'por unidade'}`:compra?'diferença histórica no lote de referência':'diferença para a meta no lote de referência'} href={destinoOportunidade(o)} acao={compra?'Comparar fornecedores':'Simular novo preço'} metodo={<><p>{compra?'Diferença entre os custos econômicos históricos':'Diferença para a meta ao preço atual'}: {moeda(o.impactoUnitario)} por unidade{o.quantidadeReferencia!=null&&<> × {numero(o.quantidadeReferencia)} unidades = {moeda(o.impactoLote??0)}</>}. {negativo&&<>Esse valor para atingir a meta é diferente do resultado negativo estimado de {moeda(perda)} no lote.</>}</p>{compra&&comparacao&&<p>Compras de {comparacao.ofertas.map(f=>data(f.ultimaCompraEm)).join(' e ')} · unidade {comparacao.ofertas[0].unidade}. Prazo, qualidade, frete mínimo e disponibilidade atual não foram comparados.</p>}<p>Quantidade da última compra, sem dados de vendas. Não é ganho garantido, perda mensal ou recomendação automática de mudança tributária.</p></>}/></li>;
  })}</ol>}
  {filtro==='custos'&&<ol className={`${styles.insights} app-op-lista`} aria-label="Alterações do Monitor Prisma">{alteracoes.map(a=><li key={a.produtoId}><InsightAlteracaoCusto alteracao={a}/></li>)}</ol>}
  {filtro==='incompletas'&&<ol className={styles.insights}>{incompletos.filter(p=>!produto||p.id===produto).map(p=><li key={p.id}><InsightCard categoria="Dados incompletos" icone={FileQuestion} titulo={p.descricao} resumo={<p>{p.precoVenda==null?'Falta o preço de venda para avaliar o resultado por unidade.':'Falta uma compra de referência para analisar o custo.'}</p>} impacto="Análise pendente" baseImpacto="sem valor econômico atribuído" href={`/plataforma/produtos?produto=${p.id}${p.precoVenda==null?'&filtro=sem-preco':''}#preco-${p.id}`} acao="Informar preço de venda" metodo={<p>Sem custo ou preço, não há base suficiente para calcular a margem. A Prisma não atribui uma economia fictícia à pendência.</p>}/></li>)}</ol>}
  {((filtro==='custos'&&!alteracoes.length)||(filtro!=='custos'&&filtro!=='incompletas'&&!filtradas.length))&&<section className="app-cartao app-vazio"><h2>Nenhum insight neste filtro</h2><p>Os resultados acompanham as notas, os preços e os parâmetros da sessão.</p><Link className="app-link-acao" href="/plataforma/notas">Utilizar uma nota de exemplo<ArrowRight size={15}/></Link></section>}
 </>;
}
