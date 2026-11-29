import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import { ListaProdutos } from './lista-produtos';

export const metadata = { title: 'Produtos' };

export default function PaginaProdutos() {
  return (
    <>
      <CabecalhoPagina titulo="Produtos" descricao="Catálogo criado a partir das notas de compra. Informe o preço de venda praticado para acompanhar a margem de cada produto."/>
      <ListaProdutos/>
    </>
  );
}
