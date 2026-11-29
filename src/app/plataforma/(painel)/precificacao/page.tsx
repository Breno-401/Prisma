import { Suspense } from 'react';
import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import '@/components/plataforma/intelligence-modules.css';
import { ConteudoPrecificacao } from './conteudo-precificacao';

export const metadata = { title: 'Precificação' };

export default function PaginaPrecificacao() {
  return <><CabecalhoPagina titulo="Precificação" descricao="Encontre um preço que cubra seus custos e aproxime cada produto da margem desejada."/><Suspense><ConteudoPrecificacao/></Suspense></>;
}
