import Link from 'next/link';
import { Suspense } from 'react';
import { Calculator, FileText } from 'lucide-react';
import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import '@/components/plataforma/commercial-modules.css';
import { ListaProdutos } from './lista-produtos';

export const metadata = { title: 'Produtos' };

export default function PaginaProdutos() {
  return <>
    <CabecalhoPagina
      titulo="Produtos"
      descricao="Catálogo criado a partir das notas de compra. Informe o preço de venda para acompanhar a margem de cada produto."
      acoes={<>
        <Link href="/plataforma/precificacao" className="button button-secondary"><Calculator size={16} aria-hidden="true"/>Parâmetros de preço</Link>
        <Link href="/plataforma/notas" className="button button-primary"><FileText size={16} aria-hidden="true"/>Importar nota</Link>
      </>}
    />
    <Suspense fallback={<div className="app-cartao" role="status">Carregando produtos das notas…</div>}><ListaProdutos/></Suspense>
  </>;
}
