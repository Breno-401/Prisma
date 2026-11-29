'use client';

import Link from 'next/link';
import {ArrowRight,ChevronRight} from 'lucide-react';
import {useDemo} from './demo';
import {CabecalhoPagina} from './modulo-em-breve';
import {listarNotas,listarProdutos,oportunidades,precificacao} from '@/lib/demo/motor';
import {destinoOportunidade,ordenarOportunidades,resumirOportunidades} from '@/lib/demo/inteligencia';
import {moeda} from '@/lib/formatar';

export function VisaoGeral(){
 const {estado}=useDemo();
 const painel=oportunidades(estado),resumo=resumirOportunidades(painel);
 const produtos=listarProdutos(estado),precos=precificacao(estado);
 const abaixo=precos.produtos.filter(p=>p.situacao==='PREJUIZO'||p.situacao==='ABAIXO_DA_META').length;
 const atencao=ordenarOportunidades(painel.oportunidades).slice(0,3);
 const semPreco=produtos.find(p=>p.precoVenda==null);
 return <>
  <CabecalhoPagina titulo="Seu negócio, sob uma nova perspectiva." descricao="Das notas de compra às próximas decisões. Veja o que os dados da sua loja revelam sobre custos, preços e margem."/>
  <section className="app-inteligencia" aria-labelledby="inteligencia-prisma">
   <div><h2 id="inteligencia-prisma">Inteligência Prisma</h2><strong className="app-inteligencia-valor" data-testid="potencial-geral">{resumo.potencialTotal==null?'Potenciais separados':moeda(resumo.potencialTotal)}</strong><p>{resumo.potencialTotal==null?'Existem efeitos de preço e compra sobre o mesmo produto. Avalie cada cenário separadamente.':`em potencial econômico estimado, a partir de ${resumo.quantidade} oportunidades nos dados demonstrativos.`}</p><Link href="/plataforma/oportunidades" className="button button-primary">Avaliar oportunidades<ArrowRight size={16} aria-hidden="true"/></Link></div>
   <div className="app-inteligencia-divisao"><div><span>Diferença para a meta de margem</span><strong>{moeda(resumo.potencialPrecos)}</strong></div><div><span>Diferenças históricas de compra</span><strong>{moeda(resumo.potencialCompras)}</strong></div><p>Referência: quantidades das últimas compras. Estimativas para análise, sem garantia de ganho. {resumo.sobreposicao?'Os valores não devem ser somados.':'Neste cenário, os grupos envolvem produtos distintos.'}</p></div>
  </section>
  <dl className="app-metricas" aria-label="Situação da loja"><div><dt>Notas analisadas</dt><dd data-testid="total-notas">{listarNotas(estado).length}</dd></div><div><dt>Produtos identificados</dt><dd>{produtos.length}</dd></div><div><dt>Abaixo da meta de margem</dt><dd>{abaixo}</dd></div><div><dt>Oportunidades identificadas</dt><dd data-testid="total-oportunidades">{resumo.quantidade}</dd></div></dl>
  <div className="app-overview-grade"><section aria-labelledby="atencao"><div className="app-painel-cabecalho"><h2 id="atencao">O que merece sua atenção</h2><Link className="app-link-acao" href="/plataforma/oportunidades">Ver tudo<ArrowRight size={14}/></Link></div><ul className="app-atencao-lista">
   {atencao.map(o=><li key={`${o.tipo}-${o.produtoId}`}><Link href={destinoOportunidade(o)}><div><strong>{o.descricao}</strong><span>{o.tipo==='PREJUIZO'?'Resultado estimado negativo após despesas':o.tipo==='MARGEM_ABAIXO_DA_META'?'Margem estimada abaixo da meta':'Compra histórica com menor custo'}</span></div><div className="app-atencao-valor"><strong>{moeda(o.impactoLote??o.impactoUnitario)}</strong><span>{o.impactoLote!=null?'diferença no lote de referência':'por unidade'}</span></div><ChevronRight size={17} aria-hidden="true"/></Link></li>)}
   {semPreco&&<li><Link href={`/plataforma/produtos?produto=${semPreco.id}&filtro=sem-preco`}><div><strong>{semPreco.descricao}</strong><span>Sem preço informado. Complete para analisar a margem.</span></div><ChevronRight size={17}/></Link></li>}
   {atencao.length===0&&!semPreco&&<li><p className="app-nota-rodape">Nenhuma pendência nos dados atuais. Você pode simular novos cenários em Precificação.</p></li>}
  </ul></section><aside className="app-cartao"><h2 className="app-titulo-secao">Seu próximo passo</h2><div className="app-acoes-rapidas"><Link href="/plataforma/notas">Importar nota fiscal<ArrowRight size={17}/></Link><Link href="/plataforma/precificacao">Analisar preços<ArrowRight size={17}/></Link><Link href="/plataforma/oportunidades">Explorar oportunidades<ArrowRight size={17}/></Link></div><p className="app-overview-nota">Para demonstrar em segundos, abra Notas de compra e escolha <strong>Utilizar nota fiscal de exemplo</strong>. O custo dos produtos e as oportunidades são recalculados na mesma sessão.</p><p className="app-overview-nota">Simples Nacional · {estado.loja.municipio}, {estado.loja.uf}<br/>Sem login, envio de arquivos ou integração fiscal real.</p></aside></div>
 </>;
}
