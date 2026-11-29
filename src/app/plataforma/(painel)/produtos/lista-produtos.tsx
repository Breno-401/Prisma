'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { useDemo } from '@/components/plataforma/demo';
import { listarProdutos, precificacao } from '@/lib/demo/motor';
import { data, moeda, percentual } from '@/lib/formatar';
import type { SituacaoPreco } from '@/lib/tipos-api';
import { BotaoExportar, ThOrdenavel, useOrdenacao } from '@/components/plataforma/tabela';
import type { Produto } from '@/lib/tipos-api';
import { CampoPreco } from './campo-preco';

type ColunaProduto = 'produto' | 'custo' | 'preco' | 'bruta' | 'liquida' | 'situacao';
const GRAVIDADE: Record<SituacaoPreco, number> = { PREJUIZO: 0, INVIAVEL: 1, ABAIXO_DA_META: 2, SEM_PRECO: 3, SEM_CUSTO: 4, NA_META: 5 };
const custoDe = (p: Produto) => p.ultimoCustoLiquidoUnitario ?? p.ultimoCustoUnitario;
const margemBrutaDe = (p: Produto) => { const c = custoDe(p); return c != null && p.precoVenda != null && p.precoVenda > 0 ? (p.precoVenda - c) / p.precoVenda : null; };

const FILTROS = [
  ['todos', 'Todos'], ['sem-preco', 'Sem preço'], ['abaixo-meta', 'Abaixo da meta'], ['negativa', 'Resultado negativo'],
] as const;
type Filtro = typeof FILTROS[number][0];
const ROTULOS: Record<SituacaoPreco, string> = {
  SEM_CUSTO: 'Sem custo', SEM_PRECO: 'Sem preço', INVIAVEL: 'Revisar parâmetros',
  PREJUIZO: 'Resultado negativo', ABAIXO_DA_META: 'Abaixo da meta', NA_META: 'Na meta',
};
const ACOES: Record<SituacaoPreco, string> = {
  SEM_CUSTO: 'Importar nota de compra', SEM_PRECO: 'Informar preço de venda', INVIAVEL: 'Revisar parâmetros',
  PREJUIZO: 'Simular novo preço', ABAIXO_DA_META: 'Avaliar preço para a meta', NA_META: 'Testar preço ou desconto',
};
const destino = (id: string, situacao: SituacaoPreco) => situacao === 'SEM_CUSTO' ? '/plataforma/notas' : situacao === 'SEM_PRECO' ? `/plataforma/produtos?produto=${id}&filtro=sem-preco#preco-${id}` : `/plataforma/precificacao?produto=${id}`;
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
  const diagnosticos = [...analises.values()];
  const negativos = diagnosticos.filter((p) => p.situacao === 'PREJUIZO');
  const abaixoDaMeta = diagnosticos.filter((p) => p.situacao === 'ABAIXO_DA_META');
  const naMeta = diagnosticos.filter((p) => p.situacao === 'NA_META').length;
  const principal = [...negativos].sort((a, b) => (a.margemLiquida ?? 0) - (b.margemLiquida ?? 0))[0] ?? abaixoDaMeta[0] ?? diagnosticos.find((p) => p.situacao === 'SEM_PRECO' || p.situacao === 'INVIAVEL' || p.situacao === 'SEM_CUSTO');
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

  const { ordenados, ordem, alternar } = useOrdenacao<Produto, ColunaProduto>(visiveis, {
    produto: (p) => p.descricao, custo: custoDe, preco: (p) => p.precoVenda, bruta: margemBrutaDe,
    liquida: (p) => analises.get(p.id)?.margemLiquida, situacao: (p) => GRAVIDADE[analises.get(p.id)!.situacao],
  }, { coluna: 'situacao', direcao: 'asc' });

  return <div className="app-comercial">
    <section className="app-comercial-diagnostico" aria-labelledby="saude-produtos">
      <div className="app-comercial-diagnostico-topo">
        <div><h2 id="saude-produtos">{negativos.length > 0 ? 'Há produtos com resultado negativo' : abaixoDaMeta.length > 0 ? 'Alguns preços ainda não atingem sua meta' : semPreco > 0 ? 'Complete os preços para avaliar suas margens' : principal ? 'Revise as informações da análise' : 'Os preços analisados atendem à sua meta'}</h2>
          <p>{principal ? <><strong>{principal.descricao}</strong>: {ROTULOS[principal.situacao].toLocaleLowerCase('pt-BR')}{principal.margemLiquida != null && <> · margem estimada de {percentual(principal.margemLiquida / 100)} após despesas</>}. Avalie este produto primeiro.</> : 'Considere mercado e demanda antes de testar mudanças. Atingir a meta não é uma recomendação para reduzir o preço.'}</p>
        </div>
        {principal && <Link href={destino(principal.id, principal.situacao)} className="button button-secondary">{ACOES[principal.situacao]}<ArrowUpRight size={16} aria-hidden="true"/></Link>}
      </div>
      <dl className="app-comercial-estados" aria-label="Saúde econômica dos produtos">
        <div><dt>Resultado negativo</dt><dd className={negativos.length > 0 ? 'app-negativo' : undefined}>{negativos.length}</dd></div>
        <div><dt>Abaixo da meta</dt><dd>{abaixoDaMeta.length}</dd></div>
        <div><dt>Sem preço informado</dt><dd>{semPreco}</dd></div>
        <div><dt>Na meta</dt><dd>{naMeta}</dd></div>
      </dl>
      <p className="app-comercial-contagem">{produtos.length} produtos identificados nas notas. Estados calculados com os parâmetros da loja; abaixo da meta não inclui os produtos com resultado negativo.</p>
    </section>
    <section aria-labelledby="lista-produtos" className="app-comercial-lista">
      <div className="app-toolbar app-comercial-toolbar">
        <h2 id="lista-produtos" className="app-titulo-secao">Produtos identificados nas notas</h2>
        <div className="app-campo app-comercial-busca">
          <label className="app-visualmente-oculto" htmlFor="pesquisa-produtos">Pesquisar produtos</label>
          <Search size={18} aria-hidden="true"/>
          <input id="pesquisa-produtos" type="search" value={busca} onChange={(event) => setBusca(event.target.value)} placeholder="Buscar produto, EAN ou código"/>
        </div>
        <BotaoExportar nomeArquivo="produtos" linhas={ordenados} colunas={[
          { titulo: 'Produto', valor: (p) => p.descricao }, { titulo: 'EAN', valor: (p) => p.gtin },
          { titulo: 'Unidade', valor: (p) => p.unidade }, { titulo: 'Último fornecedor', valor: (p) => p.ultimoFornecedor },
          { titulo: 'Custo unitário líquido (R$)', valor: custoDe }, { titulo: 'Preço de venda (R$)', valor: (p) => p.precoVenda },
          { titulo: 'Margem bruta (%)', valor: (p) => { const m = margemBrutaDe(p); return m == null ? null : Math.round(m * 1000) / 10; } },
          { titulo: 'Margem após despesas (%)', valor: (p) => analises.get(p.id)?.margemLiquida },
          { titulo: 'Situação', valor: (p) => ROTULOS[analises.get(p.id)!.situacao] },
        ]}/>
      </div>
      <div className="app-filtros app-comercial-filtros" role="group" aria-label="Filtrar produtos">
        {FILTROS.map(([id, rotulo]) => <button key={id} type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)}>{rotulo}<span>{contagens[id]}</span></button>)}
      </div>
      {produtoSelecionado && <div className="app-comercial-selecao">Produto da análise selecionado <button type="button" onClick={() => setProdutoSelecionado(null)}><X size={15} aria-hidden="true"/> Mostrar todos os produtos</button></div>}
      <p className="app-comercial-contagem" role="status">{visiveis.length} de {produtos.length} produtos · filtros de margem consideram impostos, taxas e despesas da loja.</p>
      {visiveis.length === 0 ? <div className="app-cartao app-vazio"><h3>Nenhum produto corresponde à pesquisa</h3><p>Experimente outro nome ou remova os filtros para ver os produtos das notas.</p><button className="button button-secondary" onClick={() => { setBusca(''); setFiltro('todos'); setProdutoSelecionado(null); }}>Limpar filtros</button></div>
        : <div className="app-tabela-rolagem app-comercial-tabela" tabIndex={0} role="region" aria-label="Produtos identificados nas notas">
          <table className="app-tabela" role="table">
            <thead role="rowgroup"><tr role="row">
              <ThOrdenavel coluna="produto" rotulo="Produto / origem do custo" ordem={ordem} alternar={alternar}/>
              <ThOrdenavel coluna="custo" rotulo="Custo unitário líquido" ordem={ordem} alternar={alternar} numerica/>
              <ThOrdenavel coluna="preco" rotulo="Preço de venda" ordem={ordem} alternar={alternar} direcaoInicial="desc"/>
              <ThOrdenavel coluna="bruta" rotulo="Margem bruta" ordem={ordem} alternar={alternar} numerica/>
              <ThOrdenavel coluna="liquida" rotulo="Após despesas" ordem={ordem} alternar={alternar} numerica direcaoInicial="asc"/>
              <ThOrdenavel coluna="situacao" rotulo="Análise" ordem={ordem} alternar={alternar}/>
            </tr></thead>
            <tbody role="rowgroup">{ordenados.map((produto) => {
              const analise = analises.get(produto.id)!;
              const custo = produto.ultimoCustoLiquidoUnitario ?? produto.ultimoCustoUnitario;
              const margemBruta = custo != null && produto.precoVenda != null && produto.precoVenda > 0 ? (produto.precoVenda - custo) / produto.precoVenda : null;
              const tom = analise.situacao === 'PREJUIZO' || analise.situacao === 'INVIAVEL' ? 'erro' : analise.situacao === 'NA_META' ? 'ok' : 'alerta';
              return <tr key={produto.id} role="row" id={`produto-${produto.id}`}>
                <td role="cell" className="app-comercial-produto"><strong>{produto.descricao}</strong><span className="app-suave app-bloco">{produto.unidade ?? 'Unidade não informada'}{produto.ultimaCompraEm && ` · ${data(produto.ultimaCompraEm)}`}</span><details className="app-comercial-origem"><summary>Origem do custo</summary><span className="app-suave app-bloco">{produto.ultimoFornecedor ?? 'Sem compra registrada'}</span><span className="app-suave app-bloco">{produto.gtin ? `EAN ${produto.gtin}` : 'EAN não informado'}{produto.codigoFornecedor && ` · Código ${produto.codigoFornecedor}`}</span></details></td>
                <td role="cell" className="num" data-label="Custo unit. líquido">{custo != null ? moeda(custo) : 'Sem custo'}{produto.ultimoCustoUnitario != null && custo !== produto.ultimoCustoUnitario && <span className="app-suave app-bloco">Bruto {moeda(produto.ultimoCustoUnitario)}</span>}</td>
                <td role="cell" data-label="Preço de venda"><CampoPreco produtoId={produto.id} descricao={produto.descricao} preco={produto.precoVenda}/></td>
                <td role="cell" className="num" data-label="Margem bruta">{margemBruta != null ? percentual(margemBruta) : '—'}</td>
                <td role="cell" className={`num ${analise.margemLiquida != null && analise.margemLiquida < 0 ? 'app-negativo' : ''}`} data-label="Após despesas"><strong>{analise.margemLiquida != null ? percentual(analise.margemLiquida / 100) : '—'}</strong><span className="app-suave app-bloco">Meta {percentual(analise.margemDesejada / 100)}</span></td>
                <td role="cell" className="app-comercial-analise"><span className={`app-selo app-selo-${tom}`}>{ROTULOS[analise.situacao]}</span>{analise.situacao === 'SEM_PRECO' ? <button type="button" className="app-comercial-link" onClick={(evento) => evento.currentTarget.closest('tr')?.querySelector('input')?.focus()}>Informar preço de venda <ArrowUpRight size={15} aria-hidden="true"/></button> : <Link href={destino(produto.id, analise.situacao)} className="app-comercial-link" aria-label={`${ACOES[analise.situacao]} de ${produto.descricao}`}>{ACOES[analise.situacao]} <ArrowUpRight size={15} aria-hidden="true"/></Link>}</td>
              </tr>;
            })}</tbody>
          </table>
        </div>}
      <p className="app-nota-rodape">Margem bruta considera o preço menos o custo líquido de aquisição. A margem após despesas é uma estimativa com impostos sobre a venda, taxas, comissões e rateio dos gastos fixos. Consulte a contribuição e os parâmetros em Precificação.</p>
    </section>
  </div>;
}
