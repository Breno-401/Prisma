'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, CalendarDays, FileText, Package, Search, Wallet } from 'lucide-react';
import { GradeIndicadores, Indicador } from '@/components/plataforma/indicadores';
import { useDemo } from '@/components/plataforma/demo';
import { BotaoExportar, ThOrdenavel, useOrdenacao } from '@/components/plataforma/tabela';
import { listarNotas } from '@/lib/demo/motor';
import { data, moeda } from '@/lib/formatar';
import type { ResumoNota } from '@/lib/tipos-api';

type Coluna = 'numero' | 'fornecedor' | 'emissao' | 'itens' | 'valor';

/** Indicadores do topo da página de notas. */
export function IndicadoresNotas() {
  const { estado } = useDemo();
  const notas = listarNotas(estado);
  const total = notas.reduce((soma, n) => soma + n.valorTotal, 0);
  const itens = notas.reduce((soma, n) => soma + n.itens, 0);
  const produtos = new Set(estado.notas.flatMap((n) => n.itens.map((i) => i.produtoId))).size;
  const ultima = notas[0];
  return (
    <GradeIndicadores rotulo="Resumo das notas de compra">
      <Indicador icone={FileText} rotulo="Notas registradas" valor={notas.length} apoio={`${itens} itens no total`}/>
      <Indicador icone={Wallet} rotulo="Valor comprado" valor={moeda(total)} apoio={notas.length ? `Média de ${moeda(total / notas.length)} por nota` : 'Nenhuma nota ainda'}/>
      <Indicador icone={Package} rotulo="Produtos identificados" valor={produtos} apoio="Catálogo criado pelas notas" href="/plataforma/produtos" rotuloLink="Ver produtos"/>
      <Indicador icone={CalendarDays} rotulo="Última compra" valor={ultima ? data(ultima.emitidaEm) : '—'} apoio={ultima ? `NF ${ultima.numero} · ${ultima.fornecedor}` : 'Sem compras registradas'}/>
    </GradeIndicadores>
  );
}

const normalizar = (valor: string) => valor.normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase('pt-BR');

export function ListaNotas() {
  const { estado } = useDemo();
  const notas = listarNotas(estado);
  const [busca, setBusca] = useState('');
  const [fornecedor, setFornecedor] = useState('');
  const fornecedores = [...new Map(notas.map((n) => [n.fornecedorId, n.fornecedor])).entries()].sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'));

  const filtradas = notas.filter((n) => (!fornecedor || n.fornecedorId === fornecedor)
    && normalizar(`${n.numero} ${n.fornecedor} ${n.chave}`).includes(normalizar(busca.trim())));
  const { ordenados, ordem, alternar } = useOrdenacao<ResumoNota, Coluna>(filtradas, {
    numero: (n) => n.numero, fornecedor: (n) => n.fornecedor, emissao: (n) => n.emitidaEm, itens: (n) => n.itens, valor: (n) => n.valorTotal,
  }, { coluna: 'emissao', direcao: 'desc' });
  const total = filtradas.reduce((soma, n) => soma + n.valorTotal, 0);

  return (
    <section aria-labelledby="notas-importadas" className="app-cartao app-tabela-cartao">
      <div className="app-tabela-cabecalho">
        <div>
          <h2 id="notas-importadas" className="app-titulo-secao">Notas de compra</h2>
          <p className="app-suave" role="status">{filtradas.length} de {notas.length} notas · {moeda(total)}</p>
        </div>
        <div className="app-tabela-ferramentas">
          <div className="app-campo app-busca">
            <label className="app-visualmente-oculto" htmlFor="pesquisa-notas">Pesquisar notas</label>
            <Search size={16} aria-hidden="true"/>
            <input id="pesquisa-notas" type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Número, fornecedor ou chave"/>
          </div>
          <div className="app-campo app-filtro-select">
            <label className="app-visualmente-oculto" htmlFor="filtro-fornecedor">Filtrar por fornecedor</label>
            <select id="filtro-fornecedor" value={fornecedor} onChange={(e) => setFornecedor(e.target.value)}>
              <option value="">Todos os fornecedores</option>
              {fornecedores.map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
            </select>
          </div>
          <BotaoExportar nomeArquivo="notas-de-compra" linhas={ordenados} colunas={[
            { titulo: 'Número', valor: (n) => n.numero }, { titulo: 'Série', valor: (n) => n.serie },
            { titulo: 'Fornecedor', valor: (n) => n.fornecedor }, { titulo: 'Emissão', valor: (n) => data(n.emitidaEm) },
            { titulo: 'Itens', valor: (n) => n.itens }, { titulo: 'Valor total (R$)', valor: (n) => n.valorTotal },
            { titulo: 'Chave de acesso (fictícia)', valor: (n) => n.chave },
          ]}/>
        </div>
      </div>

      {filtradas.length === 0 ? (
        <div className="app-vazio app-vazio-tabela">
          <h3>Nenhuma nota encontrada</h3>
          <p>Ajuste a pesquisa ou o fornecedor selecionado.</p>
          <button type="button" className="button button-secondary" onClick={() => { setBusca(''); setFornecedor(''); }}>Limpar filtros</button>
        </div>
      ) : (
        <>
          <div className="app-tabela-rolagem app-notas-desktop" role="region" aria-label="Notas de compra" tabIndex={0}>
            <table className="app-tabela">
              <caption className="app-visualmente-oculto">Notas de compra fictícias; use os cabeçalhos para ordenar</caption>
              <thead>
                <tr>
                  <ThOrdenavel coluna="numero" rotulo="Nota / série" ordem={ordem} alternar={alternar} direcaoInicial="desc"/>
                  <ThOrdenavel coluna="fornecedor" rotulo="Fornecedor" ordem={ordem} alternar={alternar}/>
                  <ThOrdenavel coluna="emissao" rotulo="Emissão" ordem={ordem} alternar={alternar} direcaoInicial="desc"/>
                  <ThOrdenavel coluna="itens" rotulo="Itens" ordem={ordem} alternar={alternar} numerica/>
                  <ThOrdenavel coluna="valor" rotulo="Valor total" ordem={ordem} alternar={alternar} numerica/>
                  <th scope="col"><span className="app-visualmente-oculto">Detalhes</span></th>
                </tr>
              </thead>
              <tbody>
                {ordenados.map((n) => (
                  <tr key={n.id}>
                    <td><Link href={`/plataforma/notas/${n.id}`}>NF {n.numero}<span className="app-suave app-bloco">Série {n.serie}</span></Link></td>
                    <td>{n.fornecedor}</td>
                    <td>{data(n.emitidaEm)}</td>
                    <td className="num">{n.itens}</td>
                    <td className="num"><strong>{moeda(n.valorTotal)}</strong></td>
                    <td><Link href={`/plataforma/notas/${n.id}`} className="app-link-acao" aria-label={`Ver detalhes da nota ${n.numero}`}>Detalhes<ArrowUpRight size={15} aria-hidden="true"/></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="app-notas-mobile">
            {ordenados.map((n) => (
              <article key={n.id} className="app-nota-mobile">
                <div><h3>NF {n.numero} · série {n.serie}</h3><strong>{moeda(n.valorTotal)}</strong></div>
                <p>{n.fornecedor}</p>
                <div><p>{data(n.emitidaEm)} · {n.itens} itens</p><Link href={`/plataforma/notas/${n.id}`} className="app-link-acao">Ver detalhes<ArrowUpRight size={14} aria-hidden="true"/></Link></div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
