import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import { ImportarNotas } from './importar-notas';
import { ListaNotas } from './lista-notas';

export const metadata = { title: 'Notas de compra' };

export default function PaginaNotas() {
  return (
    <>
      <CabecalhoPagina titulo="Notas de compra" descricao="Cada nota importada cria ou atualiza o catálogo e registra o custo completo de cada item: produto, frete, seguro, outras despesas, IPI e ICMS-ST, menos descontos."/>
      <ImportarNotas/>
      <ListaNotas/>
    </>
  );
}
