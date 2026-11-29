'use client';

import Link from 'next/link';
import {ArrowDownRight,ArrowRight,ArrowUpRight} from 'lucide-react';
import {useDemo} from './demo';
import {monitorarCustos,type AlteracaoCusto} from '@/lib/demo/monitor';
import {NOTA_PARA_IMPORTAR} from '@/lib/demo/dados';
import {data,moeda,numero} from '@/lib/formatar';
import {InsightCard} from './insight-card';
import styles from './intelligence-round.module.css';

const pct=(n:number|null)=>n==null?'Sem base anterior':`${n>0?'+':''}${numero(n)}%`;
export function InsightAlteracaoCusto({alteracao:a}:{alteracao:AlteracaoCusto}){
 const aumento=a.variacaoUnitaria>0;
 return <InsightCard categoria={aumento?'Custo aumentou':'Custo diminuiu'} icone={aumento?ArrowUpRight:ArrowDownRight} tom={aumento?'warning':'info'} titulo={a.descricao} resumo={<p>O custo passou de <strong>{moeda(a.anterior.custoEconomico)}</strong> para <strong>{moeda(a.atual.custoEconomico)} por {a.unidade}</strong> ({pct(a.variacaoPercentual)}). {a.precoAtual!=null?`Ao manter o preço atual de ${moeda(a.precoAtual)}, o resultado estimado ${aumento?'diminui':'aumenta'} ${moeda(Math.abs(a.impactoResultadoUnitario??0))} por unidade.`:'Informe o preço de venda para avaliar o efeito sobre a margem.'}</p>} impacto={a.impactoResultadoUnitario!=null?`${a.impactoResultadoUnitario>0?'+':''}${moeda(a.impactoResultadoUnitario)}`:moeda(a.variacaoUnitaria)} baseImpacto={a.impactoResultadoUnitario!=null?'variação do resultado por unidade, mantendo o preço atual':'variação do custo por unidade'} href={a.precoAtual!=null?`/plataforma/precificacao?simular=${a.produtoId}#simulador`:`/plataforma/produtos?produto=${a.produtoId}&filtro=sem-preco`} acao={a.precoAtual!=null?'Simular novo preço':'Informar preço de venda'} metodo={<><p>Compra anterior: NF {a.anterior.numero}, {data(a.anterior.data)}, {a.anterior.fornecedor}. Compra mais recente: NF {a.atual.numero}, {data(a.atual.data)}, {a.atual.fornecedor}. Mesma unidade de comparação: {a.unidade}.</p><p>Custos econômicos conforme as hipóteses tributárias configuradas. Variação = custo novo − anterior; percentual = variação ÷ custo anterior. O resultado mantém o preço de venda atual e as mesmas despesas nos dois cenários; não há histórico de preços de venda.</p>{a.margemAnterior!=null&&a.margemAtual!=null&&<p>Margem estimada após despesas: {numero(a.margemAnterior)}% → {numero(a.margemAtual)}% ({numero(a.variacaoMargem??0)} pontos percentuais).</p>}{a.impactoLote!=null&&<p>No lote de referência de {numero(a.atual.quantidade)} {a.unidade}, o efeito estimado seria {moeda(a.impactoLote)}. Não é volume de vendas nem perda mensal comprovada.</p>}<p>Este efeito pode coincidir com oportunidades de margem e compra e não é somado ao potencial econômico.</p></>}/>;
}

export function MonitorPrisma(){
 const {estado}=useDemo();const todas=monitorarCustos(estado);
 const importada=todas.filter(a=>a.atual.notaId===NOTA_PARA_IMPORTAR.id);
 const visiveis=(importada.length?importada:todas).slice(0,2);
 return <section className={styles.monitor} aria-labelledby="monitor-interno"><div className="app-painel-cabecalho"><div><h2 id="monitor-interno">Monitor Prisma</h2><p className="app-suave">{importada.length?'O que mudou com a nota de exemplo.':'O que mudou entre as últimas compras.'} Análise dos dados desta sessão.</p></div><Link className="app-link-acao" href="/plataforma/oportunidades?categoria=custos">Ver alterações<ArrowRight size={14}/></Link></div><div className={styles.monitorGrid}>{visiveis.map(a=><article key={a.produtoId} className={styles.monitorItem}><div className={styles.monitorHeading}><strong>{a.descricao}</strong><span data-up={a.variacaoUnitaria>0}>{pct(a.variacaoPercentual)}</span></div><p className={styles.costPair}><span>{moeda(a.anterior.custoEconomico)}</span><ArrowRight size={14}/><strong>{moeda(a.atual.custoEconomico)} / {a.unidade}</strong></p><p>{a.precoAtual!=null?`Mantendo o preço atual, ${a.variacaoUnitaria>0?'reduz':'amplia'} o resultado em ${moeda(Math.abs(a.impactoResultadoUnitario??0))} por unidade.`:'Falta o preço de venda para analisar a margem.'}</p><Link className="app-link-acao" href={`/plataforma/oportunidades?categoria=custos&produto=${a.produtoId}`}>Entender o impacto<ArrowRight size={14}/></Link></article>)}</div>{!visiveis.length&&<p className="app-nota-rodape">Uma segunda compra do mesmo produto permite comparar custos. Utilize uma nota de exemplo para explorar o fluxo.</p>}<p className="app-nota-rodape">Base: notas demonstrativas; sem monitoramento externo, histórico de vendas ou alertas automáticos.</p></section>;
}
