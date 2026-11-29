import Link from 'next/link';
import { Suspense } from 'react';
import { Package, Percent } from 'lucide-react';
import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import '@/components/plataforma/intelligence-modules.css';
import { AbasPrecificacao } from './abas-precificacao';

export const metadata = { title: 'Precificação' };

export default function PaginaPrecificacao() {
  return <>
    <CabecalhoPagina
      titulo="Precificação"
      descricao="Calcule o preço de venda com custo das notas, despesas, tributos por dentro e CBS/IBS por fora, e compare com o preço de mercado."
      acoes={<>
        <Link href="/plataforma/produtos" className="button button-secondary"><Package size={16} aria-hidden="true"/>Editar preços</Link>
        <Link href="/plataforma/precificacao?aba=produtos#simulador" className="button button-secondary"><Percent size={16} aria-hidden="true"/>Simular desconto</Link>
      </>}
    />
    <Suspense><AbasPrecificacao/></Suspense>
  </>;
}
