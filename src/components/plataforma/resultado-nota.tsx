'use client';
import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import {useDemo} from './demo';
import {resumirImpactoNota} from '@/lib/demo/monitor';
import {moeda,numero} from '@/lib/formatar';
import styles from './intelligence-round.module.css';

export function ResultadoNota({notaId}:{notaId:string}){
 const {estado}=useDemo();const resumo=resumirImpactoNota(estado,notaId);if(!resumo)return null;
 return <section className={styles.importSummary} aria-label="O que a nota revelou"><h3>O que esta nota revelou</h3><dl className={styles.importStats}><div><dt>Produtos identificados</dt><dd>{resumo.produtosIdentificados}</dd></div><div><dt>Custos atualizados</dt><dd>{resumo.custosAtualizados}</dd></div><div><dt>Oportunidades relacionadas</dt><dd>{resumo.oportunidadesRelacionadas.length}</dd></div></dl><ul className={styles.importChanges}>{resumo.alteracoes.map(a=><li key={a.produtoId}><strong>{a.descricao}</strong><span>{moeda(a.anterior.custoEconomico)} → {moeda(a.atual.custoEconomico)} / {a.unidade} ({numero(a.variacaoPercentual??0)}%)</span><Link href={`/plataforma/oportunidades?categoria=custos&produto=${a.produtoId}`}>Ver o que mudou e avaliar o impacto<ArrowRight size={14}/></Link></li>)}</ul>{resumo.semComparacao>0&&<p className="app-nota-rodape">{resumo.semComparacao} produto(s) sem uma mudança comparável entre as últimas compras.</p>}<p className="app-nota-rodape">Custos econômicos segundo as hipóteses da sessão. A consequência mantém o preço atual para comparar; não representa ganho realizado.</p></section>;
}
