import type {ItemDemo,NotaDemo} from './dados';
import {analisar,creditoItem,custoItem,listarProdutos,oportunidades,type EstadoDemo} from './motor.ts';

const arred=(n:number,casas=2)=>Math.round((n+Number.EPSILON)*10**casas)/10**casas;

type Compra={nota:NotaDemo;item:ItemDemo};
function referencia(estado:EstadoDemo,{nota,item}:Compra){
 const custo=custoItem(item);
 return {notaId:nota.id,numero:nota.numero,data:nota.emitidaEm,fornecedor:estado.fornecedores.find(f=>f.id===nota.fornecedorId)?.nomeFantasia??'Fornecedor não identificado',quantidade:item.quantidade,custoBruto:custo.custoUnitario,custoEconomico:arred((custo.custoTotal-creditoItem(item,estado.tributarios))/item.quantidade,6)};
}

/** Derived history, not a monitoring service. Hold today's selling price constant;
 * the demo has no historic selling-price or actual sales-volume records. */
export function monitorarCustos(estado:EstadoDemo){
 return listarProdutos(estado).flatMap(produto=>{
  const compras=estado.notas.flatMap(nota=>nota.itens.filter(item=>item.produtoId===produto.id).map(item=>({nota,item}))).sort((a,b)=>b.nota.emitidaEm.localeCompare(a.nota.emitidaEm));
  const atualCompra=compras[0];
  const anteriorCompra=atualCompra&&compras.find(c=>c.nota.emitidaEm<atualCompra.nota.emitidaEm);
  if(!atualCompra||!anteriorCompra||!produto.unidade)return [];
  const atual=referencia(estado,atualCompra),anterior=referencia(estado,anteriorCompra);
  if(![atual.custoEconomico,anterior.custoEconomico].every(Number.isFinite)||atual.custoEconomico<0||anterior.custoEconomico<0)return [];
  const variacaoUnitaria=arred(atual.custoEconomico-anterior.custoEconomico,6);
  if(Math.abs(variacaoUnitaria)<.000001)return [];
  const preco=produto.precoVenda;
  const analiseAnterior=preco!=null&&preco>0?analisar(anterior.custoEconomico,preco,estado.parametros):null;
  const analiseAtual=preco!=null&&preco>0?analisar(atual.custoEconomico,preco,estado.parametros):null;
  const impactoResultadoUnitario=analiseAnterior&&analiseAtual?arred(analiseAtual.lucro-analiseAnterior.lucro,4):null;
  return [{produtoId:produto.id,descricao:produto.descricao,unidade:produto.unidade,anterior,atual,precoAtual:preco,variacaoUnitaria,variacaoPercentual:anterior.custoEconomico>0?arred(variacaoUnitaria/anterior.custoEconomico*100):null,impactoResultadoUnitario,impactoLote:impactoResultadoUnitario!=null?arred(impactoResultadoUnitario*atual.quantidade):null,margemAnterior:analiseAnterior?.margemLiquida??null,margemAtual:analiseAtual?.margemLiquida??null,variacaoMargem:analiseAnterior&&analiseAtual?arred(analiseAtual.margemLiquida-analiseAnterior.margemLiquida):null}];
 }).sort((a,b)=>Number(b.variacaoUnitaria>0)-Number(a.variacaoUnitaria>0)||Math.abs(b.variacaoUnitaria*b.atual.quantidade)-Math.abs(a.variacaoUnitaria*a.atual.quantidade));
}

export type AlteracaoCusto=ReturnType<typeof monitorarCustos>[number];

export function resumirImpactoNota(estado:EstadoDemo,notaId:string){
 const nota=estado.notas.find(n=>n.id===notaId);
 if(!nota)return null;
 const ids=new Set(nota.itens.map(i=>i.produtoId));
 const alteracoes=monitorarCustos(estado).filter(a=>a.atual.notaId===notaId);
 return {numero:nota.numero,produtosIdentificados:ids.size,custosAtualizados:ids.size,alteracoes,semComparacao:ids.size-alteracoes.length,oportunidadesRelacionadas:oportunidades(estado).oportunidades.filter(o=>ids.has(o.produtoId))};
}
