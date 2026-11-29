'use client';

import Link from 'next/link';
import { ArrowRight, ChevronRight, CircleAlert, FileText, Lightbulb, Percent, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useDemo } from './demo';
import { GraficoBarras } from './grafico-barras';
import { CabecalhoPagina } from './modulo-em-breve';
import { MonitorPrisma } from './monitor-prisma';
import { listarFornecedores, listarNotas, listarProdutos, oportunidades, precificacao } from '@/lib/demo/motor';
import { destinoOportunidade, ordenarOportunidades, resumirOportunidades } from '@/lib/demo/inteligencia';
import { moeda } from '@/lib/formatar';
import type { SituacaoPreco } from '@/lib/tipos-api';

const pct = (valor: number) => `${valor.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

const SITUACAO: Record<SituacaoPreco, string> = {
  PREJUIZO: 'Resultado negativo', ABAIXO_DA_META: 'Abaixo da meta', NA_META: 'Na meta',
  SEM_PRECO: 'Sem preço', SEM_CUSTO: 'Sem custo', INVIAVEL: 'Revisar parâmetros',
};

function Indicador({ icone: Icone, rotulo, valor, apoio, href, tom, children }: {
  icone: LucideIcon; rotulo: string; valor: string; apoio: ReactNode; href?: string; tom?: 'alerta'; children?: ReactNode;
}) {
  return (
    <div className="app-kpi" data-tom={tom}>
      <div className="app-kpi-topo">
        <span className="app-kpi-icone" aria-hidden="true"><Icone size={18}/></span>
        <span className="app-kpi-rotulo">{rotulo}</span>
      </div>
      <strong className="app-kpi-valor">{valor}</strong>
      <span className="app-kpi-apoio">{apoio}</span>
      {children}
      {href && <Link href={href} className="app-kpi-link">Ver detalhes<ArrowRight size={14} aria-hidden="true"/></Link>}
    </div>
  );
}

export function VisaoGeral() {
  const { estado } = useDemo();
  const painel = oportunidades(estado);
  const resumo = resumirOportunidades(painel);
  const produtos = listarProdutos(estado);
  const { produtos: analisados, parametros } = precificacao(estado);
  const notas = listarNotas(estado);
  const fornecedores = listarFornecedores(estado);

  const comMargem = analisados.filter((p) => p.margemLiquida != null);
  const margemMedia = comMargem.length ? comMargem.reduce((soma, p) => soma + p.margemLiquida!, 0) / comMargem.length : null;
  const abaixo = analisados.filter((p) => p.situacao === 'PREJUIZO' || p.situacao === 'ABAIXO_DA_META');
  const negativos = analisados.filter((p) => p.situacao === 'PREJUIZO').length;
  const totalCompras = notas.reduce((soma, n) => soma + n.valorTotal, 0);
  const atencao = ordenarOportunidades(painel.oportunidades).slice(0, 4);
  const semPreco = produtos.find((p) => p.precoVenda == null);

  return (
    <>
      <CabecalhoPagina
        titulo="Visão geral"
        descricao="Resultado dos produtos, compras registradas e oportunidades da loja, a partir das notas de compra."
        acoes={<>
          <Link href="/plataforma/oportunidades" className="button button-secondary">Ver oportunidades</Link>
          <Link href="/plataforma/notas" className="button button-primary"><FileText size={16} aria-hidden="true"/>Importar nota</Link>
        </>}
      />

      <section className="app-kpis" aria-label="Indicadores da loja">
        <Indicador icone={Lightbulb} rotulo="Potencial estimado" valor={resumo.potencialTotal == null ? 'Ver por grupo' : moeda(resumo.potencialTotal)} apoio={`${resumo.quantidade} oportunidades de margem e compra`} href="/plataforma/oportunidades">
          <details className="app-kpi-metodo">
            <summary>Como calculamos</summary>
            <dl>
              <div><dt>Diferença para a meta de margem</dt><dd>{moeda(resumo.potencialPrecos)}</dd></div>
              <div><dt>Diferença histórica de compra</dt><dd>{moeda(resumo.potencialCompras)}</dd></div>
            </dl>
            <p>{resumo.sobreposicao ? 'Os grupos atingem os mesmos produtos e não são somados.' : 'Os grupos envolvem produtos distintos.'} Quantidades das últimas compras, não vendas comprovadas; sem ganho garantido.</p>
          </details>
        </Indicador>
        <Indicador icone={Percent} rotulo="Margem média após despesas" valor={margemMedia == null ? '—' : pct(margemMedia)} apoio={`Meta da loja: ${pct(parametros.margemDesejada)} · ${comMargem.length} produtos com preço`} href="/plataforma/precificacao"/>
        <Indicador icone={CircleAlert} rotulo="Produtos abaixo da meta" valor={`${abaixo.length} de ${comMargem.length}`} apoio={negativos ? `${negativos} com resultado negativo` : 'Nenhum com resultado negativo'} href="/plataforma/produtos?filtro=abaixo-meta" tom={negativos ? 'alerta' : undefined}/>
        <Indicador icone={FileText} rotulo="Compras registradas" valor={moeda(totalCompras)} apoio={`${notas.length} notas · ${fornecedores.length} fornecedores`} href="/plataforma/notas"/>
      </section>

      <div className="app-graficos">
        <GraficoBarras
          titulo="Margem após despesas por produto"
          descricao={`Preço atual contra o custo da última compra, impostos, taxas e despesas fixas. Linha: meta de ${pct(parametros.margemDesejada)}.`}
          rotuloValor="Margem após despesas"
          dados={[...comMargem].sort((a, b) => a.margemLiquida! - b.margemLiquida!).map((p) => ({
            id: p.id, rotulo: p.descricao, valor: p.margemLiquida!, detalhe: SITUACAO[p.situacao], href: `/plataforma/precificacao?produto=${p.id}`,
          }))}
          formatar={pct}
          referencia={{ valor: parametros.margemDesejada, rotulo: `Meta ${pct(parametros.margemDesejada)}` }}
        />
        <GraficoBarras
          titulo="Compras por fornecedor"
          descricao="Valor total das notas de compra registradas para cada fornecedor."
          rotuloValor="Total comprado"
          dados={fornecedores.map((f) => ({
            id: f.id, rotulo: f.nomeFantasia ?? f.razaoSocial, valor: f.totalComprado,
            detalhe: `${f.notas} ${f.notas === 1 ? 'nota' : 'notas'} · ${totalCompras ? pct((f.totalComprado / totalCompras) * 100) : '—'} do total`,
            href: '/plataforma/fornecedores',
          }))}
          formatar={moeda}
        />
      </div>

      <div className="app-overview-grade">
        <section className="app-cartao" aria-labelledby="atencao">
          <div className="app-painel-cabecalho">
            <h2 id="atencao">O que merece sua atenção</h2>
            <Link className="app-link-acao" href="/plataforma/oportunidades">Ver tudo<ArrowRight size={14} aria-hidden="true"/></Link>
          </div>
          <ul className="app-atencao-lista">
            {atencao.map((o) => (
              <li key={`${o.tipo}-${o.produtoId}`}>
                <Link href={destinoOportunidade(o)}>
                  <div>
                    <strong>{o.descricao}</strong>
                    <span>{o.tipo === 'PREJUIZO' ? 'Resultado negativo após despesas' : o.tipo === 'MARGEM_ABAIXO_DA_META' ? 'Margem abaixo da meta' : 'Compra histórica com menor custo'}</span>
                  </div>
                  <div className="app-atencao-valor">
                    <strong>{moeda(o.tipo === 'PREJUIZO' ? Math.abs(o.lucroUnitario ?? 0) * (o.quantidadeReferencia ?? 1) : o.impactoLote ?? o.impactoUnitario)}</strong>
                    <span>{o.tipo === 'PREJUIZO' ? 'resultado negativo no lote' : 'diferença no lote de referência'}</span>
                  </div>
                  <ChevronRight size={17} aria-hidden="true"/>
                </Link>
              </li>
            ))}
            {semPreco && (
              <li>
                <Link href={`/plataforma/produtos?produto=${semPreco.id}&filtro=sem-preco`}>
                  <div><strong>{semPreco.descricao}</strong><span>Falta o preço de venda para completar a análise.</span></div>
                  <ChevronRight size={17} aria-hidden="true"/>
                </Link>
              </li>
            )}
          </ul>
        </section>
        <aside className="app-cartao" aria-labelledby="proximo-passo">
          <h2 id="proximo-passo" className="app-titulo-secao">Atalhos</h2>
          <div className="app-acoes-rapidas">
            <Link href="/plataforma/notas">Importar nota de exemplo<ArrowRight size={17} aria-hidden="true"/></Link>
            <Link href="/plataforma/precificacao">Simular preço ou desconto<ArrowRight size={17} aria-hidden="true"/></Link>
            <Link href="/plataforma/tributario#comparacao">Comparar fornecedores<ArrowRight size={17} aria-hidden="true"/></Link>
            <Link href="/plataforma/oportunidades?categoria=custos">Ver alterações de custo<ArrowRight size={17} aria-hidden="true"/></Link>
          </div>
          <p className="app-overview-nota">Uma nova nota atualiza custos, resultados e oportunidades nesta sessão. Dados fictícios, sem leitura fiscal real.</p>
        </aside>
      </div>

      <MonitorPrisma/>
    </>
  );
}
