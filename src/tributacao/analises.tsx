'use client';

// Análises que só a Prisma faz, porque tem as notas, os fornecedores e os produtos da loja:
// ponto de virada, crédito por fornecedor e preço e margem por produto.

import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Entrada, Resultado } from './calculo.ts';
import {
  creditoPorFornecedor, margemPorProduto, trocasDeFornecedor, viradaPorCompras, viradaPorFornecedorRegular,
  type MargemCenario, type NotaCompra, type PontoCurva, type ProdutoLoja,
} from './notas.ts';

const moeda = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pct = (v: number, casas = 1) => `${v.toLocaleString('pt-BR', { maximumFractionDigits: casas })}%`;
const moedaCurta = (v: number) => (Math.abs(v) >= 1_000_000
  ? `R$ ${(v / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`
  : Math.abs(v) >= 1_000 ? `R$ ${(v / 1_000).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} mil` : v === 0 ? 'R$ 0' : moeda(v));

// ---------- Ponto de virada ----------

export function PontoDeVirada({ entrada }: { entrada: Entrada }) {
  const compras = useMemo(() => viradaPorCompras(entrada), [entrada]);
  const fornecedores = useMemo(() => viradaPorFornecedorRegular(entrada), [entrada]);
  const atual = entrada.comprasPercentual;
  const regularHoje = 100 - entrada.comprasFornecedorSimples;

  const fraseCompras = compras.sempreCompensa
    ? 'Com essas vendas e esse mix de compras, o híbrido custa menos em qualquer volume de compras.'
    : compras.virada == null
      ? 'Com esse mix de compras, o híbrido não compensa nem com 100% do faturamento em compras: o crédito não alcança o imposto das vendas.'
      : `O híbrido passa a compensar quando as compras chegam a ${pct(compras.virada)} do faturamento, mantendo o mesmo mix de fornecedores e produtos. Hoje elas são ${pct(atual)}.`;
  const soRegular = useMemo(
    () => (entrada.comprasFornecedorSimples > 0 ? viradaPorCompras({ ...entrada, comprasFornecedorSimples: 0 }) : null),
    [entrada],
  );
  const fraseFornecedores = fornecedores.sempreCompensa
    ? null
    : fornecedores.virada == null
      ? `Mesmo com 100% das compras de fornecedores do regime regular, o híbrido não compensa com ${pct(atual)} do faturamento em compras.`
      : `Mantendo ${pct(atual)} do faturamento em compras, o híbrido compensa quando pelo menos ${pct(fornecedores.virada)} das compras vêm de fornecedores do regime regular. Hoje são ${pct(regularHoje)}.`;
  const fraseSoRegular = soRegular?.virada != null && soRegular.virada > 0 && (compras.virada == null || soRegular.virada < compras.virada - 0.05)
    ? `Se todas as compras viessem de fornecedores do regime regular, o híbrido compensaria a partir de ${pct(soRegular.virada)} do faturamento em compras.`
    : null;

  return (
    <section className="trib-cartao" aria-labelledby="trib-virada">
      <div className="trib-secao-titulo">
        <h3 id="trib-virada">Ponto de virada</h3>
        <span className="trib-selo-prisma">Exclusivo Prisma</span>
      </div>
      <p className="trib-dica">Quanto a loja precisaria comprar para o crédito das compras pagar a troca para o híbrido em 2027.</p>
      <p className="trib-destaque">{fraseCompras}</p>
      <Grafico curva={compras.curva} atual={atual} virada={compras.virada} rotuloX="Compras em % do faturamento"/>
      {(fraseSoRegular || fraseFornecedores) && (
        <ul className="trib-nota trib-lista-nota">
          {fraseSoRegular && <li>{fraseSoRegular}</li>}
          {fraseFornecedores && <li>{fraseFornecedores}</li>}
        </ul>
      )}
    </section>
  );
}

function ticks(max: number): number[] {
  if (!(max > 0)) return [0];
  const bruto = max / 4;
  const potencia = 10 ** Math.floor(Math.log10(bruto));
  const passo = [1, 2, 2.5, 5, 10].map((m) => m * potencia).find((p) => p >= bruto) ?? bruto;
  return Array.from({ length: Math.ceil(max / passo) + 1 }, (_, i) => i * passo);
}

function Grafico({ curva, atual, virada, rotuloX }: { curva: PontoCurva[]; atual: number; virada: number | null; rotuloX: string }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [largura, setLargura] = useState(640);
  const [foco, setFoco] = useState<number | null>(null);
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const obs = new ResizeObserver(([e]) => setLargura(Math.max(280, e.contentRect.width)));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const estreito = largura < 520;
  const altura = estreito ? 220 : 260;
  const m = { t: 16, r: estreito ? 12 : 84, b: 40, l: estreito ? 52 : 64 };
  const maxY = Math.max(...curva.flatMap((p) => [p.tradicional, p.hibrido]));
  const eixoY = ticks(maxY);
  const topoY = eixoY[eixoY.length - 1] || 1;
  const x = (v: number) => m.l + (v / 100) * (largura - m.l - m.r);
  const y = (v: number) => altura - m.b - (v / topoY) * (altura - m.t - m.b);
  const linha = (chave: 'tradicional' | 'hibrido') => curva.map((p, i) => `${i ? 'L' : 'M'}${x(p.x).toFixed(1)},${y(p[chave]).toFixed(1)}`).join('');
  const ultimo = curva[curva.length - 1];
  const viradaY = virada != null ? y(curva[0].tradicional) : 0;
  const ponto = foco != null ? curva[foco] : null;

  const mover = (ev: PointerEvent<SVGRectElement>) => {
    const r = ev.currentTarget.getBoundingClientRect();
    const v = ((ev.clientX - r.left) / r.width) * 100;
    const passo = 100 / (curva.length - 1);
    setFoco(Math.min(curva.length - 1, Math.max(0, Math.round(v / passo))));
  };

  return (
    <div className="trib-grafico">
      <ul className="trib-legenda" aria-hidden="true">
        <li><span style={{ background: 'var(--trib-s1)' }}/>Simples tradicional</li>
        <li><span style={{ background: 'var(--trib-s2)' }}/>Simples híbrido</li>
      </ul>
      <div className="trib-grafico-area" ref={caixa}>
        <svg width={largura} height={altura} role="img" aria-label={`Imposto anual em 2027 conforme o volume de compras. ${virada != null ? `As linhas se cruzam em ${pct(virada)} do faturamento.` : 'As linhas não se cruzam.'}`}>
          {eixoY.map((t) => (
            <g key={t}>
              <line x1={m.l} x2={largura - m.r} y1={y(t)} y2={y(t)} className="trib-grade-linha"/>
              <text x={m.l - 8} y={y(t)} className="trib-eixo" textAnchor="end" dominantBaseline="middle">{moedaCurta(t)}</text>
            </g>
          ))}
          {[0, 25, 50, 75, 100].map((t) => <text key={t} x={x(t)} y={altura - m.b + 18} className="trib-eixo" textAnchor="middle">{t}%</text>)}
          <text x={(m.l + largura - m.r) / 2} y={altura - 4} className="trib-eixo" textAnchor="middle">{rotuloX}</text>

          {atual >= 0 && atual <= 100 && <>
            <line x1={x(atual)} x2={x(atual)} y1={m.t} y2={altura - m.b} className="trib-marco"/>
            <text x={x(atual) + (atual > 80 ? -6 : 6)} y={m.t + 10} className="trib-eixo trib-eixo-forte" textAnchor={atual > 80 ? 'end' : 'start'}>Hoje: {pct(atual)}</text>
          </>}

          <path d={linha('tradicional')} className="trib-serie" style={{ stroke: 'var(--trib-s1)' }}/>
          <path d={linha('hibrido')} className="trib-serie" style={{ stroke: 'var(--trib-s2)' }}/>

          {virada != null && virada > 0 && <>
            <circle cx={x(virada)} cy={viradaY} r={6} className="trib-virada-ponto"/>
            <text x={x(virada)} y={viradaY - 12} className="trib-eixo trib-eixo-forte" textAnchor="middle">Virada: {pct(virada)}</text>
          </>}

          {!estreito && <>
            <text x={largura - m.r + 8} y={y(ultimo.tradicional)} className="trib-rotulo-serie" dominantBaseline="middle">Tradicional</text>
            <text x={largura - m.r + 8} y={y(ultimo.hibrido) + (Math.abs(y(ultimo.hibrido) - y(ultimo.tradicional)) < 14 ? 14 : 0)} className="trib-rotulo-serie" dominantBaseline="middle">Híbrido</text>
          </>}

          {ponto && <>
            <line x1={x(ponto.x)} x2={x(ponto.x)} y1={m.t} y2={altura - m.b} className="trib-cruz"/>
            <circle cx={x(ponto.x)} cy={y(ponto.tradicional)} r={4.5} className="trib-foco" style={{ fill: 'var(--trib-s1)' }}/>
            <circle cx={x(ponto.x)} cy={y(ponto.hibrido)} r={4.5} className="trib-foco" style={{ fill: 'var(--trib-s2)' }}/>
          </>}
          <rect x={m.l} y={m.t} width={largura - m.l - m.r} height={altura - m.t - m.b} fill="transparent" onPointerMove={mover} onPointerLeave={() => setFoco(null)}/>
        </svg>
        {ponto && (
          <div className="trib-tooltip" style={{ left: Math.min(largura - 190, Math.max(0, x(ponto.x) + 12)), top: m.t }} role="status">
            <strong>Compras: {pct(ponto.x, 0)} do faturamento</strong>
            <span><i style={{ background: 'var(--trib-s1)' }}/>Tradicional <b>{moeda(ponto.tradicional)}</b></span>
            <span><i style={{ background: 'var(--trib-s2)' }}/>Híbrido <b>{moeda(ponto.hibrido)}</b></span>
            <span>Diferença <b>{ponto.hibrido - ponto.tradicional > 0 ? '+' : ''}{moeda(ponto.hibrido - ponto.tradicional)}</b></span>
          </div>
        )}
      </div>
      <details className="trib-tabela-dados">
        <summary>Ver os dados em tabela</summary>
        <div className="trib-rolagem">
          <table className="trib-tabela">
            <thead><tr><th scope="col">Compras (% do faturamento)</th><th scope="col" className="num">Tradicional</th><th scope="col" className="num">Híbrido</th><th scope="col" className="num">Diferença</th></tr></thead>
            <tbody>{curva.filter((_, i) => i % 5 === 0).map((p) => <tr key={p.x}><th scope="row">{pct(p.x, 0)}</th><td className="num">{moeda(p.tradicional)}</td><td className="num">{moeda(p.hibrido)}</td><td className="num">{moeda(p.hibrido - p.tradicional)}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

// ---------- Crédito por fornecedor ----------

export function CreditoFornecedores({ notas, entrada }: { notas: NotaCompra[]; entrada: Entrada }) {
  const lista = useMemo(() => creditoPorFornecedor(notas, entrada.creditoFornecedorSimples, entrada.tratamentoPreco), [notas, entrada]);
  const trocas = useMemo(() => trocasDeFornecedor(notas, entrada.creditoFornecedorSimples, entrada.tratamentoPreco), [notas, entrada]);
  const perdido = lista.reduce((s, l) => s + (l.creditoSeRegular - l.credito), 0);
  return (
    <section className="trib-cartao" aria-labelledby="trib-fornecedores">
      <div className="trib-secao-titulo">
        <h3 id="trib-fornecedores">Crédito por fornecedor no híbrido</h3>
        <span className="trib-selo-prisma">Das suas notas</span>
      </div>
      <p className="trib-dica">Crédito de CBS e IBS que cada fornecedor geraria em 2027, com as compras das notas repetidas ao longo do ano. O regime vem do CRT informado na nota.</p>
      <div className="trib-rolagem">
        <table className="trib-tabela">
          <thead><tr><th scope="col">Fornecedor</th><th scope="col">Regime na nota</th><th scope="col" className="num">Compras por ano</th><th scope="col" className="num">Crédito no híbrido</th><th scope="col" className="num">Se fosse do regime regular</th></tr></thead>
          <tbody>
            {lista.map((l) => (
              <tr key={l.fornecedor.id}>
                <th scope="row">{l.fornecedor.nome}</th>
                <td>{l.fornecedor.simples ? 'Simples Nacional' : 'Regime regular'}</td>
                <td className="num">{moeda(l.comprasAnuais)}</td>
                <td className="num">{moeda(l.credito)}</td>
                <td className="num">{l.fornecedor.simples ? moeda(l.creditoSeRegular) : 'Já é regular'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {perdido > 0.005 && <p className="trib-destaque">Comprando de fornecedores do Simples, a loja deixa de aproveitar cerca de {moeda(perdido)} de crédito por ano no híbrido.</p>}
      {trocas.length > 0 && <>
        <h4>Mesmo produto, fornecedor com custo líquido menor</h4>
        <ul className="trib-trocas">
          {trocas.map((t) => (
            <li key={t.produtoId}>
              <strong>{t.descricao}</strong>
              <span>Hoje: {t.atual.fornecedor.nome}, {moeda(t.atual.custoUnitario)} por unidade, {moeda(t.atual.custoLiquido)} depois do crédito.</span>
              <span>{t.melhor.fornecedor.nome}: {moeda(t.melhor.custoUnitario)} por unidade, {moeda(t.melhor.custoLiquido)} depois do crédito.</span>
              <span className="trib-ganho">No híbrido, {moeda(t.ganhoUnitario)} a menos por unidade.</span>
            </li>
          ))}
        </ul>
        <p className="trib-fonte">Comparação com a última compra de cada fornecedor. São preços históricos: confira prazo, frete e disponibilidade antes de trocar.</p>
      </>}
    </section>
  );
}

// ---------- Preço e margem por produto ----------

function CelulaMargem({ c, mostrarPreco }: { c: MargemCenario; mostrarPreco?: boolean }) {
  return (
    <td className="num">
      {mostrarPreco && <span className="trib-bloco">Preço {moeda(c.preco)}</span>}
      <span className={c.margem < 0 ? 'trib-negativo' : undefined}>{moeda(c.margem)}</span>
      <span className="trib-bloco trib-suave">{pct(c.margemPercentual)} do preço</span>
    </td>
  );
}

export function PrecoMargem({ produtos, notas, resultado, entrada, linkProduto }: {
  produtos: ProdutoLoja[]; notas: NotaCompra[]; resultado: Resultado; entrada: Entrada; linkProduto?: (id: string) => string;
}) {
  const lista = useMemo(
    () => margemPorProduto(produtos, notas, resultado.anos[0], resultado.rbt12, entrada.creditoFornecedorSimples),
    [produtos, notas, resultado, entrada.creditoFornecedorSimples],
  );
  if (!lista.length) return null;
  const pioraMantendo = lista.filter((m) => m.hibridoMantendo.margem < m.tradicional.margem).length;
  return (
    <section className="trib-cartao" aria-labelledby="trib-margem">
      <div className="trib-secao-titulo">
        <h3 id="trib-margem">Preço e margem dos seus produtos em 2027</h3>
        <span className="trib-selo-prisma">Dos seus produtos</span>
      </div>
      <p className="trib-dica">Margem por unidade com o preço de venda cadastrado e o último custo de compra. No tradicional, desconta o DAS da loja; no híbrido, o DAS residual mais CBS e IBS da venda, menos o crédito da compra.</p>
      <p className="trib-destaque">{pioraMantendo === 0
        ? 'Mantendo o preço, nenhum produto perde margem no híbrido.'
        : `Mantendo o preço, ${pioraMantendo} de ${lista.length} produtos ganham menos no híbrido. Repassando, o preço ao cliente sobe.`}</p>
      <div className="trib-rolagem">
        <table className="trib-tabela trib-tabela-margem">
          <thead><tr>
            <th scope="col">Produto</th><th scope="col" className="num">Preço e custo</th>
            <th scope="col" className="num">Tradicional</th><th scope="col" className="num">Híbrido mantendo o preço</th><th scope="col" className="num">Híbrido repassando</th>
          </tr></thead>
          <tbody>
            {lista.map((m) => (
              <tr key={m.produtoId}>
                <th scope="row">
                  {m.descricao}
                  {linkProduto && <a className="trib-link" href={linkProduto(m.produtoId)}>Ver na Precificação<ArrowRight size={13} aria-hidden="true"/></a>}
                </th>
                <td className="num"><span className="trib-bloco">{moeda(m.tradicional.preco)}</span><span className="trib-bloco trib-suave">Custo {moeda(m.custo)}</span></td>
                <CelulaMargem c={m.tradicional}/>
                <CelulaMargem c={m.hibridoMantendo}/>
                <CelulaMargem c={m.hibridoRepassando} mostrarPreco/>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="trib-fonte">Margem antes das demais despesas (cartão, comissão, despesas fixas). Use a Precificação para ver o preço completo.</p>
    </section>
  );
}
