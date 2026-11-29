import Link from 'next/link';
import { Scale } from 'lucide-react';
import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import '@/components/plataforma/commercial-modules.css';
import { ListaFornecedores } from './lista-fornecedores';

export const metadata = { title: 'Fornecedores' };

export default function PaginaFornecedores() {
  return <>
    <CabecalhoPagina
      titulo="Fornecedores"
      descricao="Quem fornece para a loja, quanto você compra de cada um e os custos históricos de cada produto."
      acoes={<Link href="/plataforma/tributario?aba=creditos#comparacao" className="button button-secondary"><Scale size={16} aria-hidden="true"/>Comparar fornecedores</Link>}
    />
    <ListaFornecedores/>
  </>;
}
