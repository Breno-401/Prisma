'use client';

import Link from 'next/link';
import {ArrowUpRight} from 'lucide-react';
import {useDemo} from '@/components/plataforma/demo';
import {listarNotas} from '@/lib/demo/motor';
import {data,moeda} from '@/lib/formatar';

export function ListaNotas(){
 const {estado}=useDemo(),notas=listarNotas(estado);
 return <section aria-labelledby="notas-importadas"><div className="app-notas-resumo"><h2 id="notas-importadas" className="app-titulo-secao">Suas notas de compra <span className="app-suave">({notas.length})</span></h2><span className="app-suave">{moeda(notas.reduce((s,n)=>s+n.valorTotal,0))} em compras registradas</span></div>
  <div className="app-tabela-rolagem app-notas-desktop"><table className="app-tabela"><caption className="app-visualmente-oculto">Notas de compra fictícias, ordenadas por emissão</caption><thead><tr><th scope="col">Nota / série</th><th scope="col">Fornecedor</th><th scope="col">Emissão</th><th scope="col" className="num">Itens</th><th scope="col" className="num">Valor total</th><th scope="col"><span className="app-visualmente-oculto">Detalhes</span></th></tr></thead><tbody>{notas.map(n=><tr key={n.id}><td><Link href={`/plataforma/notas/${n.id}`}>NF {n.numero}<span className="app-suave app-bloco">Série {n.serie}</span></Link></td><td>{n.fornecedor}</td><td>{data(n.emitidaEm)}</td><td className="num">{n.itens}</td><td className="num"><strong>{moeda(n.valorTotal)}</strong></td><td><Link href={`/plataforma/notas/${n.id}`} className="app-link-acao" aria-label={`Ver detalhes da nota ${n.numero}`}>Detalhes<ArrowUpRight size={15}/></Link></td></tr>)}</tbody></table></div>
  <div className="app-notas-mobile">{notas.map(n=><article key={n.id} className="app-nota-mobile"><div><h3>NF {n.numero} · série {n.serie}</h3><strong>{moeda(n.valorTotal)}</strong></div><p>{n.fornecedor}</p><div><p>{data(n.emitidaEm)} · {n.itens} itens</p><Link href={`/plataforma/notas/${n.id}`} className="app-link-acao">Ver detalhes<ArrowUpRight size={14}/></Link></div></article>)}</div>
 </section>;
}
