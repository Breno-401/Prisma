import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import { ImportarNotas } from './importar-notas';
import { IndicadoresNotas, ListaNotas } from './lista-notas';

export const metadata = { title: 'Notas de compra' };

export default function PaginaNotas() {
  return (
    <>
      <CabecalhoPagina titulo="Notas de compra" descricao="Importe as NF-e de compra para calcular o custo completo de cada produto: valor, frete, IPI, ICMS-ST e descontos. Dados fictícios nesta demonstração."/>
      <IndicadoresNotas/>
      <ImportarNotas/>
      <ListaNotas/>
    </>
  );
}
