import { NOTA_PARA_IMPORTAR, NOTAS } from '@/lib/demo/dados';
import { DetalheNota } from './detalhe-nota';

export const metadata = { title: 'Nota de compra' };

// Exportação estática: uma página por nota fictícia, inclusive a que a demonstração "importa".
export const dynamicParams = false;

export function generateStaticParams() {
  return [...NOTAS, NOTA_PARA_IMPORTAR].map((nota) => ({ id: nota.id }));
}

export default async function PaginaNota({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetalheNota id={id}/>;
}
