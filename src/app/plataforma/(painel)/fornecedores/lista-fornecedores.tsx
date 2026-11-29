'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, Check, CircleCheck, FileText, Package, Search, Truck } from 'lucide-react';
import { Alerta, GradeIndicadores, Indicador } from '@/components/plataforma/indicadores';
import { useDemo } from '@/components/plataforma/demo';
import { custoItem, listarFornecedores, oportunidades, tributario } from '@/lib/demo/motor';
import { data, documento, moeda, numero } from '@/lib/formatar';
import { BotaoExportar, ThOrdenavel, useOrdenacao } from '@/components/plataforma/tabela';
import type { Fornecedor } from '@/lib/tipos-api';

export function ListaFornecedores() {
  const { estado } = useDemo();
  const fornecedores = listarFornecedores(estado);
  const [selecionadoId, setSelecionadoId] = useState(fornecedores[0]?.id ?? '');
  const [busca, setBusca] = useState('');
  const selecionado = fornecedores.find((fornecedor) => fornecedor.id === selecionadoId);
  const visiveis = fornecedores.filter((fornecedor) => `${fornecedor.nomeFantasia} ${fornecedor.razaoSocial} ${fornecedor.documento} ${fornecedor.municipio}`.toLocaleLowerCase('pt-BR').includes(busca.toLocaleLowerCase('pt-BR').trim()));
  const { ordenados, ordem, alternar } = useOrdenacao<Fornecedor, 'nome' | 'local' | 'notas' | 'total' | 'ultima'>(visiveis, {
    nome: (f) => f.nomeFantasia ?? f.razaoSocial, local: (f) => [f.municipio, f.uf].filter(Boolean).join(' '),
    notas: (f) => f.notas, total: (f) => f.totalComprado, ultima: (f) => f.ultimaCompraEm,
  }, { coluna: 'total', direcao: 'desc' });
  const produtosAdquiridos = new Set(estado.notas.flatMap((nota) => nota.itens.map((item) => item.produtoId)));
  const comparacoes = tributario(estado).comparacao;
  const comparaveis = new Set(comparacoes.map((produto) => produto.produtoId));
  const oportunidade = oportunidades(estado).oportunidades.filter((item) => item.tipo === 'FORNECEDOR_MAIS_BARATO').sort((a, b) => (b.impactoLote ?? b.impactoUnitario) - (a.impactoLote ?? a.impactoUnitario))[0];
  const comparacao = comparacoes.find((item) => item.produtoId === oportunidade?.produtoId);
  const ultima = comparacao?.ofertas.find((oferta) => oferta.fornecedorId === comparacao.fornecedorAtualId);
  const alternativa = comparacao?.ofertas[0];
  const compras = estado.notas.filter((nota) => nota.fornecedorId === selecionadoId)
    .sort((a, b) => b.emitidaEm.localeCompare(a.emitidaEm))
    .flatMap((nota) => nota.itens.map((item) => ({ item, nota })));
  const ultimas = compras.filter(({ item }, indice) => compras.findIndex((compra) => compra.item.produtoId === item.produtoId) === indice);

  const diferencasCompra = oportunidades(estado).oportunidades.filter((item) => item.tipo === 'FORNECEDOR_MAIS_BARATO');
  const volume = fornecedores.reduce((soma, fornecedor) => soma + fornecedor.totalComprado, 0);

  return <div className="app-comercial">
    <GradeIndicadores rotulo="Resumo dos fornecedores">
      <Indicador icone={Truck} rotulo="Fornecedores" valor={fornecedores.length} apoio="Identificados nas notas de compra"/>
      <Indicador icone={FileText} rotulo="Volume comprado" valor={moeda(volume)} apoio={`${estado.notas.length} notas registradas`}/>
      <Indicador icone={Package} rotulo="Produtos adquiridos" valor={produtosAdquiridos.size} apoio={`${comparaveis.size} comprados de mais de um fornecedor`}/>
      <Indicador icone={ArrowDownRight} rotulo="Diferença de compra" valor={moeda(diferencasCompra.reduce((soma, o) => soma + (o.impactoLote ?? 0), 0))} apoio={`${diferencasCompra.length} produtos com compra mais barata no histórico`} href="/plataforma/tributario?aba=creditos#comparacao" rotuloLink="Comparar" tom={diferencasCompra.length ? 'atencao' : undefined}/>
    </GradeIndicadores>
    {oportunidade && comparacao && ultima && alternativa ? <section className="app-cartao app-comercial-compra-insight" aria-labelledby="oportunidade-compra">
      <div className="app-comercial-compra-cabecalho"><div><h2 id="oportunidade-compra">Maior diferença de compra: {oportunidade.descricao}</h2><p>O histórico mostra um custo menor em outro fornecedor. Confira as condições antes da próxima compra.</p></div><Link href={`/plataforma/tributario?produto=${oportunidade.produtoId}#comparacao`} className="button button-secondary">Comparar fornecedores <ArrowUpRight size={16} aria-hidden="true"/></Link></div>
      <dl className="app-comercial-comparacao-compra">
        <div><dt>Compra mais recente</dt><dd>{ultima.fornecedor}<strong>{moeda(ultima.custoLiquidoUnitario)} / {ultima.unidade}</strong><span>{data(ultima.ultimaCompraEm)} · {numero(ultima.quantidade)} {ultima.unidade}</span></dd></div>
        <div><dt>Alternativa histórica de menor custo</dt><dd>{alternativa.fornecedor}<strong>{moeda(alternativa.custoLiquidoUnitario)} / {alternativa.unidade}</strong><span>{data(alternativa.ultimaCompraEm)} · {numero(alternativa.quantidade)} {alternativa.unidade}</span></dd></div>
        <div><dt>Diferença no lote de referência</dt><dd><strong>{oportunidade.impactoLote != null ? moeda(oportunidade.impactoLote) : 'Sem quantidade de referência'}</strong><span>{moeda(oportunidade.impactoUnitario)} por {ultima.unidade}{oportunidade.quantidadeReferencia != null && ` × ${numero(oportunidade.quantidadeReferencia)} ${ultima.unidade}`}</span></dd></div>
      </dl>
      <p className="app-nota-rodape">Custos líquidos conforme as hipóteses tributárias da loja. A diferença projeta o lote da compra mais recente e não representa economia realizada. Os preços são históricos: disponibilidade, frete e condições atuais precisam ser confirmados. Menor custo não torna um fornecedor a melhor escolha em todos os aspectos.</p>
    </section> : <Alerta icone={CircleCheck} tom="ok" titulo="Nenhuma compra mais barata no histórico">Para comparar, o mesmo produto precisa aparecer em notas de fornecedores diferentes.</Alerta>}
    <section aria-labelledby="fornecedores-lista" className="app-comercial-lista app-painel-tabela">
      <div className="app-toolbar app-comercial-toolbar">
        <div><h2 id="fornecedores-lista" className="app-titulo-secao">Fornecedores identificados nas notas</h2><p className="app-suave">Consulte os produtos e custos encontrados nas notas de cada fornecedor.</p></div>
        <div className="app-campo app-comercial-busca"><label className="app-visualmente-oculto" htmlFor="pesquisa-fornecedores">Pesquisar fornecedores</label><Search size={18} aria-hidden="true"/><input id="pesquisa-fornecedores" type="search" value={busca} onChange={(evento) => setBusca(evento.target.value)} placeholder="Buscar fornecedor ou CNPJ"/></div>
        <BotaoExportar nomeArquivo="fornecedores" linhas={ordenados} colunas={[
          { titulo: 'Fornecedor', valor: (f) => f.nomeFantasia ?? f.razaoSocial }, { titulo: 'Razão social', valor: (f) => f.razaoSocial },
          { titulo: 'CNPJ (fictício)', valor: (f) => documento(f.documento) }, { titulo: 'Município', valor: (f) => f.municipio }, { titulo: 'UF', valor: (f) => f.uf },
          { titulo: 'Notas', valor: (f) => f.notas }, { titulo: 'Total comprado (R$)', valor: (f) => f.totalComprado },
          { titulo: 'Última compra', valor: (f) => f.ultimaCompraEm ? data(f.ultimaCompraEm) : null },
        ]}/>
      </div>
      {visiveis.length === 0 ? <div className="app-cartao app-vazio"><h3>Nenhum fornecedor encontrado</h3><p>Busque por nome, CNPJ ou município.</p><button className="button button-secondary" onClick={() => setBusca('')}>Limpar pesquisa</button></div> :
        <div className="app-tabela-rolagem app-comercial-tabela" role="region" aria-label="Fornecedores identificados" tabIndex={0}>
          <table className="app-tabela" role="table"><thead role="rowgroup"><tr role="row">
            <ThOrdenavel coluna="nome" rotulo="Fornecedor" ordem={ordem} alternar={alternar}/>
            <ThOrdenavel coluna="local" rotulo="Localização" ordem={ordem} alternar={alternar}/>
            <ThOrdenavel coluna="notas" rotulo="Notas" ordem={ordem} alternar={alternar} numerica/>
            <ThOrdenavel coluna="total" rotulo="Total comprado" ordem={ordem} alternar={alternar} numerica/>
            <ThOrdenavel coluna="ultima" rotulo="Última compra" ordem={ordem} alternar={alternar} direcaoInicial="desc"/>
            <th scope="col"><span className="app-visualmente-oculto">Produtos adquiridos</span></th>
          </tr></thead>
            <tbody role="rowgroup">{ordenados.map((fornecedor) => <tr key={fornecedor.id} role="row" className={selecionadoId === fornecedor.id ? 'app-comercial-linha-ativa' : undefined}>
              <td role="cell" className="app-comercial-produto"><strong>{fornecedor.nomeFantasia ?? fornecedor.razaoSocial}</strong><span className="app-suave app-bloco">{fornecedor.nomeFantasia && fornecedor.razaoSocial}</span><span className="app-suave app-bloco">CNPJ {documento(fornecedor.documento)}</span></td>
              <td role="cell" data-label="Localização">{[fornecedor.municipio, fornecedor.uf].filter(Boolean).join(' · ') || 'Não informada'}</td>
              <td role="cell" className="num" data-label="Notas recebidas">{fornecedor.notas}</td>
              <td role="cell" className="num" data-label="Total comprado"><strong>{moeda(fornecedor.totalComprado)}</strong></td>
              <td role="cell" data-label="Última compra">{fornecedor.ultimaCompraEm ? data(fornecedor.ultimaCompraEm) : 'Sem compra'}</td>
              <td role="cell"><button type="button" className="app-icone-botao app-comercial-ver" aria-pressed={selecionadoId === fornecedor.id} aria-controls="fornecedor-produtos" aria-label={`Ver produtos de ${fornecedor.nomeFantasia ?? fornecedor.razaoSocial}`} onClick={() => setSelecionadoId(fornecedor.id)}>{selecionadoId === fornecedor.id && <Check size={15} aria-hidden="true"/>}Ver produtos</button></td>
            </tr>)}</tbody>
          </table>
        </div>}
    </section>
    {selecionado && <section id="fornecedor-produtos" className="app-cartao app-comercial-detalhe" aria-labelledby="fornecedor-selecionado">
      <div className="app-comercial-detalhe-topo"><div><h2 id="fornecedor-selecionado">Produtos de {selecionado.nomeFantasia ?? selecionado.razaoSocial}</h2><p className="app-suave">{ultimas.length} produtos · última compra registrada de cada produto</p></div><span className="app-selo">Histórico de compras</span></div>
      {ultimas.length === 0 ? <p className="app-nota-rodape">Ainda não há produtos nas notas deste fornecedor. Importe uma nota para consultar o histórico.</p> : <ul className="app-comercial-compras">{ultimas.map(({ item, nota }) => {
        const produto = estado.produtos.find((produto) => produto.id === item.produtoId)!;
        return <li key={produto.id}>
          <div><strong>{produto.descricao}</strong><span className="app-suave app-bloco">{data(nota.emitidaEm)} · Nota {nota.numero} · {numero(item.quantidade)} {produto.unidade}</span></div>
          <div className="app-comercial-custo"><strong>{moeda(custoItem(item).custoUnitario)} / {produto.unidade}</strong><span className="app-suave app-bloco">Custo bruto de aquisição</span></div>
          {comparaveis.has(produto.id) ? <Link href={`/plataforma/tributario?produto=${produto.id}#comparacao`} className="app-comercial-link">Comparar fornecedores <ArrowUpRight size={16} aria-hidden="true"/></Link> : <span className="app-suave">Só um fornecedor nas notas</span>}
        </li>;
      })}</ul>}
      <p className="app-nota-rodape">Os valores refletem compras passadas, incluindo os custos registrados na nota. Compare a mesma unidade e observe as datas: não são cotações atuais e o menor custo histórico não define a melhor escolha hoje. A análise tributária detalha os créditos potenciais conforme as hipóteses da loja.</p>
    </section>}
  </div>;
}
