'use client';

import {useId,type ReactNode} from 'react';
import Link from 'next/link';
import {ArrowRight,type LucideIcon} from 'lucide-react';
import styles from './intelligence-round.module.css';

export function InsightCard({categoria,icone:Icone,titulo,resumo,impacto,baseImpacto,metodo,href,acao,tom='info'}:{categoria:string;icone:LucideIcon;titulo:string;resumo:ReactNode;impacto:string;baseImpacto:string;metodo:ReactNode;href:string;acao:string;tom?:'info'|'warning'|'danger'}){
 const id=useId();
 return <article className={`${styles.insight} prisma-insight`} data-tone={tom} aria-labelledby={id}>
  <div className={styles.identity}><Icone size={21} aria-hidden="true"/><span>{categoria}</span></div>
  <div className={styles.content}><h3 id={id}>{titulo}</h3><div className={styles.summary}>{resumo}</div><Link href={href} className={styles.action}>{acao}<ArrowRight size={15} aria-hidden="true"/></Link><details className={styles.method}><summary>Como calculamos isso?</summary><div>{metodo}</div></details></div>
  <div className={styles.impact}><strong>{impacto}</strong><span>{baseImpacto}</span></div>
 </article>;
}
