import Link from 'next/link';
import {Suspense} from 'react';
import {SlidersHorizontal} from 'lucide-react';
import {CabecalhoPagina} from '@/components/plataforma/modulo-em-breve';
import {ConteudoOportunidades} from './conteudo-oportunidades';
import styles from '@/components/plataforma/intelligence-round.module.css';

export const metadata={title:'Oportunidades'};

export default function PaginaOportunidades(){
 return <div className={styles.page}>
  <CabecalhoPagina titulo="Oportunidades" descricao="Onde a loja deixa dinheiro na mesa: preços abaixo da meta, resultado negativo, compras mais baratas e alterações de custo, com o impacto estimado de cada uma." acoes={<Link href="/plataforma/precificacao" className="button button-secondary"><SlidersHorizontal size={16} aria-hidden="true"/>Ajustar parâmetros</Link>}/>
  <Suspense fallback={<p role="status">Preparando análises…</p>}><ConteudoOportunidades/></Suspense>
 </div>;
}
