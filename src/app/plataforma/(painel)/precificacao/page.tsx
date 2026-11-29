import Link from 'next/link';
import { Suspense } from 'react';
import { Package, Percent } from 'lucide-react';
import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import '@/components/plataforma/intelligence-modules.css';
import { ConteudoPrecificacao } from './conteudo-precificacao';

export const metadata = { title: 'Precificação' };

export default function PaginaPrecificacao() {
  return <>
    <CabecalhoPagina
      titulo="Precificação"
      descricao="Preço sugerido, margem e contribuição de cada produto, a partir do custo da última compra e dos parâmetros da loja."
      acoes={<>
        <Link href="/plataforma/produtos" className="button button-secondary"><Package size={16} aria-hidden="true"/>Editar preços</Link>
        <Link href="#simulador" className="button button-primary"><Percent size={16} aria-hidden="true"/>Simular desconto</Link>
      </>}
    />
    <Suspense><ConteudoPrecificacao/></Suspense>
  </>;
}
