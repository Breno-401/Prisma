'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { useDemo } from '@/components/plataforma/demo';
import { listarProdutos, precificacao } from '@/lib/demo/motor';
import { data, moedaPrecisa, percentual } from '@/lib/formatar';
import type { SituacaoPreco } from '@/lib/tipos-api';
import { CampoPreco } from './campo-preco';

const FILTROS = [
  ['todos', 'Todos'], ['sem-preco', 'Sem preço'], ['abaixo-meta', 'Abaixo da meta'], ['negativa', 'Margem negativa'],
] as const;
type Filtro = typeof FILTROS[number][0];
const ROTULOS: Record<SituacaoPreco, string> = {
  SEM_CUSTO: 'Sem custo', SEM_PRECO: 'Sem preço', INVIAVEL: 'Revisar parâmetros',
  PREJUIZO: 'Margem negativa', ABAIXO_DA_META: 'Abaixo da meta', NA_META: 'Na meta',
};
const normalizar = (valor: string) => valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');

export function ListaProdutos() {
  const parametros = useSearchParams();
  return <Catalogo key={parametros.toString()} filtroInicial={parametros.get('filtro')} produtoInicial={parametros.get('produto')}/>;
}

function Catalogo({ filtroInicial, produtoInicial }: { filtroInicial: string | null; produtoInicial: string | null }) {
  const { estado } = useDemo();
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<Filtro>(FILTROS.some(([id]) => id === filtroInicial) ? filtroInicial as Filtro : 'todos');
  const [produtoSelecionado, setProdutoSelecionado] = useState(produtoInicial);
  const produtos = listarProdutos(estado);
  const analises = new Map(precificacao(estado).produtos.map((produto) => [produto.id, produto]));
  const semPreco = produtos.filter((p) => !p.precoVenda || p.precoVenda <= 0).length;
  const abaixo = [...analises.values()].filter((p) => p.margemLiquida != null && p.margemLiquida < p.margemDesejada).length;
  const contagens: Record<Filtro, number> = {
    todos: produtos.length, 'sem-preco': semPreco, 'abaixo-meta': abaixo,
    negativa: [...analises.values()].filter((p) => p.margemLiquida != null && p.margemLiquida < 0).length,
  };
  const visiveis = produtos.filter((produto) => {
    const analise = analises.get(produto.id)!;
    const corresponde = filtro === 'todos' || (filtro === 'sem-preco' && (!produto.precoVenda || produto.precoVenda <= 0))
      || (filtro === 'abaixo-meta' && analise.margemLiquida != null && analise.margemLiquida < analise.margemDesejada)
      || (filtro === 'negativa' && analise.margemLiquida != null && analise.margemLiquida < 0);
    return corresponde && (!produtoSelecionado || produto.id === produtoSelecionado)
      && normalizar(`${produto.descricao} ${produto.gtin ?? ''} ${produto.codigoFornecedor ?? ''}`).includes(normalizar(busca.trim()));
  });

  return <div className="app-comercial">
    <dl className="app-metricas app-comercial-metricas">
      <div><dt>Produtos identificados</dt><dd>{produtos.length}</dd></div>
      <div><dt>Precisam de preço</dt><dd>{semPreco}</dd></div>
      <div><dt>Abaixo da margem desejada</dt><dd>{abaixo}</dd></div>
    </dl>
    <section aria-labelledby="lista-produtos" className="app-comercial-lista">
      <div className="app-toolbar app-comercial-toolbar">
        <h2 id="lista-produtos" className="app-titulo-secao">Produtos identificados nas notas</h2>
        <div className="app-campo app-comercial-busca">
          <label className="app-visualmente-oculto" htmlFor="pesquisa-produtos">Pesquisar produtos</label>
          <Search size={18} aria-hidden="true"/>
          <input id="pesquisa-produtos" type="search" value={busca} onChange={(event) => setBusca(event.target.value)} placeholder="Buscar produto, EAN ou código"/>
        </div>
      </div>
      <div className="app-filtros app-comercial-filtros" role="group" aria-label="Filtrar produtos">
        {FILTROS.map(([id, rotulo]) => <button key={id} type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)}>{rotulo}<span>{contagens[id]}</span></button>)}
      </div>
      {produtoSelecionado && <div className="app-comercial-selecao">Produto da análise selecionado <button type="button" onClick={() => setProdutoSelecionado(null)}><X size={15} aria-hidden="true"/> Mostrar todos os produtos</button></div>}
      <p className="app-comercial-contagem" role="status">{visiveis.length} de {produtos.length} produtos · filtros de margem consideram impostos, taxas e despesas da loja.</p>
      {visiveis.length === 0 ? <div className="app-cartao app-vazio"><h3>Nenhum produto corresponde à pesquisa</h3><p>Experimente outro nome ou remova os filtros para ver os produtos das notas.</p><button className="button button-secondary" onClick={() => { setBusca(''); setFiltro('todos'); setProdutoSelecionado(null); }}>Limpar filtros</button></div>
        : <div className="app-tabela-rolagem app-comercial-tabela" tabIndex={0} role="region" aria-label="Produtos identificados nas notas">
          <table className="app-tabela" role="table">
            <thead role="rowgroup"><tr role="row"><th scope="col">Produto / última compra</th><th scope="col" className="num">Custo unitário líquido</th><th scope="col">Preço de venda</th><th scope="col" className="num">Margem bruta</th><th scope="col" className="num">Após despesas</th><th scope="col">Análise</th></tr></thead>
            <tbody role="rowgroup">{visiveis.map((produto) => {
              const analise = analises.get(produto.id)!;
              const custo = produto.ultimoCustoLiquidoUnitario ?? produto.ultimoCustoUnitario;
              const margemBruta = custo != null && produto.precoVenda != null && produto.precoVenda > 0 ? (produto.precoVenda - custo) / produto.precoVenda : null;
              const tom = analise.situacao === 'PREJUIZO' || analise.situacao === 'INVIAVEL' ? 'erro' : analise.situacao === 'NA_META' ? 'ok' : 'alerta';
              return <tr key={produto.id} role="row" id={`produto-${produto.id}`}>
                <td role="cell" className="app-comercial-produto"><strong>{produto.descricao}</strong><span className="app-suave app-bloco">{produto.gtin ? `EAN ${produto.gtin} · ` : ''}{produto.unidade ?? 'Unidade não informada'}</span><span className="app-suave app-bloco">{produto.ultimaCompraEm ? data(produto.ultimaCompraEm) : 'Sem compra'}{produto.ultimoFornecedor && ` · ${produto.ultimoFornecedor}`}</span></td>
                <td role="cell" className="num" data-label="Custo unit. líquido">{custo != null ? moedaPrecisa(custo) : 'Sem custo'}{produto.ultimoCustoUnitario != null && custo !== produto.ultimoCustoUnitario && <span className="app-suave app-bloco">Bruto {moedaPrecisa(produto.ultimoCustoUnitario)}</span>}</td>
                <td role="cell" data-label="Preço de venda"><CampoPreco produtoId={produto.id} descricao={produto.descricao} preco={produto.precoVenda}/></td>
                <td role="cell" className="num" data-label="Margem bruta">{margemBruta != null ? percentual(margemBruta) : '—'}</td>
                <td role="cell" className={`num ${analise.margemLiquida != null && analise.margemLiquida < 0 ? 'app-negativo' : ''}`} data-label="Após despesas"><strong>{analise.margemLiquida != null ? percentual(analise.margemLiquida / 100) : '—'}</strong><span className="app-suave app-bloco">Meta {percentual(analise.margemDesejada / 100)}</span></td>
                <td role="cell" className="app-comercial-analise"><span className={`app-selo app-selo-${tom}`}>{ROTULOS[analise.situacao]}</span><Link href={`/plataforma/precificacao?produto=${produto.id}`} className="app-comercial-link" aria-label={`Analisar preço de ${produto.descricao}`}>Analisar preço <ArrowUpRight size={15} aria-hidden="true"/></Link></td>
              </tr>;
            })}</tbody>
          </table>
        </div>}
      <p className="app-nota-rodape">Margem bruta considera o preço menos o custo líquido de aquisição. A margem após despesas é uma estimativa com impostos sobre a venda, taxas, comissões e rateio dos gastos fixos. Consulte a contribuição e os parâmetros em Precificação.</p>
    </section>
  </div>;
}
