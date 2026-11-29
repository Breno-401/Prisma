'use client';

import Link from 'next/link';
import {useState} from 'react';
import {ArrowRight,TrendingDown,Truck,Target} from 'lucide-react';
import {useDemo} from '@/components/plataforma/demo';
import {listarProdutos,oportunidades,tributario} from '@/lib/demo/motor';
import {destinoOportunidade,ordenarOportunidades,resumirOportunidades} from '@/lib/demo/inteligencia';
import {data,moeda,numero} from '@/lib/formatar';
import type {Oportunidade,TipoOportunidade} from '@/lib/tipos-api';

const tipos={PREJUIZO:{rotulo:'Resultado negativo',icone:TrendingDown,classe:'app-op-prejuizo'},MARGEM_ABAIXO_DA_META:{rotulo:'Margem abaixo da meta',icone:Target,classe:'app-op-margem'},FORNECEDOR_MAIS_BARATO:{rotulo:'Oportunidade de compra',icone:Truck,classe:'app-op-fornecedor'}};
const pct=(n:number|null)=>n==null?'—':`${n.toLocaleString('pt-BR',{maximumFractionDigits:1})}%`;

export function ConteudoOportunidades(){
 const {estado}=useDemo();
 const painel=oportunidades(estado),resumo=resumirOportunidades(painel),comparacoes=tributario(estado).comparacao;
 const incompletos=listarProdutos(estado).filter(p=>p.precoVenda==null||p.ultimoCustoUnitario==null);
 const [filtro,setFiltro]=useState<'todos'|'incompletas'|TipoOportunidade>('todos');
 const filtradas=ordenarOportunidades(painel.oportunidades).filter(o=>filtro==='todos'||o.tipo===filtro);
 return <>
  <dl className="app-metricas" aria-label="Resumo de inteligência"><div><dt>Oportunidades identificadas</dt><dd>{resumo.quantidade}</dd></div><div><dt>Diferença para a meta de margem</dt><dd>{moeda(resumo.potencialPrecos)}</dd></div><div><dt>Diferenças históricas de compra</dt><dd>{moeda(resumo.potencialCompras)}</dd></div></dl>
  <p className="app-nota-rodape">{resumo.sobreposicao?'Há produtos com oportunidades nos dois grupos. Os potenciais não devem ser somados.':'Os grupos atuais envolvem produtos distintos.'} Valores usam as quantidades das últimas compras, sem representar venda realizada ou economia garantida.</p>
  <div className="app-toolbar"><div className="app-filtros" role="group" aria-label="Filtrar oportunidades">{([{id:'todos',rotulo:'Todas'},{id:'PREJUIZO',rotulo:'Resultado negativo'},{id:'MARGEM_ABAIXO_DA_META',rotulo:'Abaixo da meta'},{id:'FORNECEDOR_MAIS_BARATO',rotulo:'Compras'},{id:'incompletas',rotulo:`Dados incompletos (${incompletos.length})`}] as const).map(f=><button key={f.id} type="button" aria-pressed={filtro===f.id} onClick={()=>setFiltro(f.id)}>{f.rotulo}</button>)}</div><span className="app-suave">Prioridade: gravidade, depois impacto econômico</span></div>
  {filtro!=='incompletas'&&<ol className="app-op-lista" aria-label="Oportunidades para avaliar">{filtradas.map(o=>{
   const tipo=tipos[o.tipo],Icone=tipo.icone;
   const comparacao=comparacoes.find(c=>c.produtoId===o.produtoId);
   return <li className={`app-cartao app-op ${tipo.classe}`} key={`${o.tipo}-${o.produtoId}`}><div className="app-op-corpo"><span className="app-op-tipo"><Icone size={16} aria-hidden="true"/>{tipo.rotulo}</span><h3>{o.descricao}</h3><Descricao oportunidade={o}/><div className="app-op-base"><strong>Base do cálculo:</strong> {moeda(o.impactoUnitario)} {o.tipo==='FORNECEDOR_MAIS_BARATO'?'de diferença histórica por unidade':'de diferença para a meta por unidade ao preço atual'}{o.quantidadeReferencia!=null&&<> × {numero(o.quantidadeReferencia)} unidades da última compra = {moeda(o.impactoLote??0)}</>}.{comparacao&&o.tipo==='FORNECEDOR_MAIS_BARATO'&&<> Compras de {comparacao.ofertas.map(f=>data(f.ultimaCompraEm)).join(' e ')} · unidade {comparacao.ofertas[0].unidade}. Preço, prazo e disponibilidade atuais não foram consultados.</>}</div><Link href={destinoOportunidade(o)} className="app-link-acao app-op-acao">{o.tipo==='FORNECEDOR_MAIS_BARATO'?'Comparar histórico de compras':'Avaliar novo preço'}<ArrowRight size={16}/></Link></div><div className="app-op-impacto"><strong>{moeda(o.impactoLote??o.impactoUnitario)}</strong><span>{o.impactoLote!=null?'diferença estimada no lote de referência':'diferença por unidade'}</span></div></li>;
  })}</ol>}
  {filtro==='incompletas'&&<div className="app-op-lista">{incompletos.map(p=><section className="app-cartao app-vazio" key={p.id}><span className="app-selo">Informações incompletas</span><h2>{p.descricao}</h2><p>{p.precoVenda==null?'Informe o preço de venda para avaliar a margem deste produto.':'Importe uma nota para ter uma referência de custo.'} Nenhum potencial monetário foi atribuído a esta pendência.</p><Link href={`/plataforma/produtos?produto=${p.id}${p.precoVenda==null?'&filtro=sem-preco':''}`} className="app-link-acao">Completar informações<ArrowRight size={16}/></Link></section>)}</div>}
  {((filtro!=='incompletas'&&filtradas.length===0)||(filtro==='incompletas'&&incompletos.length===0))&&<section className="app-cartao app-vazio"><h2>Nenhuma pendência neste filtro</h2><p>Os indicadores acompanham os preços, as notas e os parâmetros da sessão. Escolha outro filtro ou simule uma decisão de preço.</p><Link href="/plataforma/precificacao" className="button button-secondary">Analisar preços</Link></section>}
 </>;
}

function Descricao({oportunidade:o}:{oportunidade:Oportunidade}){
 if(o.tipo==='FORNECEDOR_MAIS_BARATO')return <p>A última compra foi de <strong>{o.fornecedorAtual}</strong> a {moeda(o.custoAtual!)} por unidade. No histórico, <strong>{o.fornecedorMelhor}</strong> forneceu a {moeda(o.custoMelhor!)}. Compare as condições antes de uma nova compra; isto não é uma cotação atual.</p>;
 if(o.tipo==='PREJUIZO')return <p>Ao preço de {moeda(o.precoVenda!)}, o resultado estimado é <strong>{moeda(o.lucroUnitario??0)} por unidade</strong>, após os impostos, taxas e despesas fixas configurados. Margem estimada de {pct(o.margemLiquida)}; meta de {pct(o.margemDesejada)}.</p>;
 return <p>A margem estimada após despesas é <strong>{pct(o.margemLiquida)}</strong>, frente à meta de {pct(o.margemDesejada)}.{o.precoSugerido!=null&&<> Avalie o preço sugerido de <strong>{moeda(o.precoSugerido)}</strong>, considerando também mercado e demanda.</>}</p>;
}
