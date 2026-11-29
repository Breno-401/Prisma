import {Suspense} from 'react';
import {CabecalhoPagina} from '@/components/plataforma/modulo-em-breve';
import {ConteudoOportunidades} from './conteudo-oportunidades';
import styles from '@/components/plataforma/intelligence-round.module.css';
export const metadata={title:'Oportunidades'};
export default function PaginaOportunidades(){return <div className={styles.page}><CabecalhoPagina titulo="Qual decisão merece sua atenção agora?" descricao="Entenda o que mudou, o impacto sobre sua rentabilidade e o próximo passo. Os insights vêm dos dados demonstrativos e dos parâmetros da sua loja."/><Suspense fallback={<p>Preparando análises…</p>}><ConteudoOportunidades/></Suspense></div>;}
