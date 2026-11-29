import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import '@/components/plataforma/commercial-modules.css';
import { ListaFornecedores } from './lista-fornecedores';

export const metadata = { title: 'Fornecedores' };

export default function PaginaFornecedores() {
  return <>
    <CabecalhoPagina titulo="Fornecedores" descricao="Suas notas revelam de quem você compra. Explore os custos históricos e compare fornecedores do mesmo produto."/>
    <ListaFornecedores/>
  </>;
}
