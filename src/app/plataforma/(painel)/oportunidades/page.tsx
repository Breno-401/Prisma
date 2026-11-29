import {CabecalhoPagina} from '@/components/plataforma/modulo-em-breve';
import {ConteudoOportunidades} from './conteudo-oportunidades';
export const metadata={title:'Oportunidades'};
export default function PaginaOportunidades(){return <><CabecalhoPagina titulo="Decisões que merecem uma segunda olhada." descricao="Entenda o problema, confira a base do cálculo e avalie o próximo passo. Toda oportunidade é derivada dos dados e parâmetros desta demonstração."/><ConteudoOportunidades/></>;}
