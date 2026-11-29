import {CabecalhoPagina} from '@/components/plataforma/modulo-em-breve';
import {ImportarNotas} from './importar-notas';
import {ListaNotas} from './lista-notas';
export const metadata={title:'Notas de compra'};
export default function PaginaNotas(){return <><CabecalhoPagina titulo="O começo de uma decisão melhor." descricao="Explore as notas da sua loja e entenda o custo completo de cada produto: compra, frete, impostos e descontos. Todos os dados desta experiência são fictícios."/><ImportarNotas/><ListaNotas/></>;}
