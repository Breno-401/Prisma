import { Suspense } from 'react';
import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import { ConteudoPrecificacao } from './conteudo-precificacao';

export const metadata = { title: 'Precificação' };

export default function PaginaPrecificacao() {
  return (
    <>
      <CabecalhoPagina titulo="Precificação" descricao="Preço sugerido = custo ÷ (1 − despesas variáveis − despesas fixas rateadas − margem desejada), tudo em % do preço de venda."/>
      {/* useSearchParams (?simular=) exige Suspense na exportação estática. */}
      <Suspense>
        <ConteudoPrecificacao/>
      </Suspense>
    </>
  );
}
