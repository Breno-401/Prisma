import { Suspense } from 'react';
import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import '@/components/plataforma/commercial-modules.css';
import { ListaProdutos } from './lista-produtos';

export const metadata = { title: 'Produtos' };

export default function PaginaProdutos() {
  return <>
    <CabecalhoPagina titulo="Produtos" descricao="Seus produtos, a partir das notas de compra. Informe o preço de venda para entender as margens e avaliar oportunidades."/>
    <Suspense fallback={<div className="app-cartao" role="status">Carregando produtos das notas…</div>}><ListaProdutos/></Suspense>
  </>;
}
