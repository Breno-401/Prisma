import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import { ListaFornecedores } from './lista-fornecedores';

export const metadata = { title: 'Fornecedores' };

export default function PaginaFornecedores() {
  return (
    <>
      <CabecalhoPagina titulo="Fornecedores" descricao="Fornecedores identificados nas notas de compra, com o volume comprado de cada um. A comparação de custo entre fornecedores, com créditos, fica no módulo Tributário."/>
      <ListaFornecedores/>
    </>
  );
}
