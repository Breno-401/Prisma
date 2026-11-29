import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import { ConteudoOportunidades } from './conteudo-oportunidades';

export const metadata = { title: 'Oportunidades' };

export default function PaginaOportunidades() {
  return (
    <>
      <CabecalhoPagina titulo="Oportunidades" descricao="Onde a loja está deixando dinheiro na mesa, do maior para o menor impacto. Tudo vem dos seus custos, preços e parâmetros."/>
      <ConteudoOportunidades/>
    </>
  );
}
