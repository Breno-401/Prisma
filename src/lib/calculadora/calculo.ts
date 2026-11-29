// Calculadora de precificação: markup divisor com tributos por dentro e CBS/IBS por fora.
// Passos (especificação, 29/11/2026):
//   1. custo líquido  = custo de compra − crédito de CBS/IBS (só quando a loja paga IBS/CBS por fora)
//   2. custo ajustado = custo líquido × (1 + perda)
//   3. tributos por dentro = DAS efetivo, ou ICMS + IRPJ/CSLL + PIS/COFINS, conforme regime e ano
//   4. preço base  = custo ajustado ÷ [1 − (DF + DV + tributos por dentro + lucro)]
//   5. preço final = preço base × [1 + (CBS + IBS) × (1 − redutor) + IS]

import {
  aliquotaPorFora, modoEfetivo, parametroDoAno, temCredito, tributosPorDentro,
  type CodigoRedutor, type ComposicaoDentro, type ModoIbsCbs, type Regime,
} from './tributos.ts';

export type EntradaCalculadora = {
  regime: Regime;
  modo: ModoIbsCbs;
  ano: number;
  rbt12: number;
  /** Custo unitário de compra: valor + frete + IPI + ICMS-ST rateados (R$). */
  custoCompra: number;
  /** CBS + IBS destacados por unidade na nota de entrada (R$). */
  creditoNota: number;
  /** Sem destaque na nota: estima o crédito supondo fornecedor no regime regular. */
  estimarCredito: boolean;
  icmsSt: boolean;
  redutor: CodigoRedutor;
  /** Imposto Seletivo, % sobre o preço (por NCM). */
  impostoSeletivo: number;
  /** Perda sobre o custo, 0 a 100 (%). */
  perda: number;
  despesasFixasMensais: number;
  faturamentoMensal: number;
  comissao: number;
  taxaCartao: number;
  embalagem: number;
  outros: number;
  lucro: number;
  /** Tributos por dentro digitados pelo lojista, substituindo a sugestão (%). */
  tributosDentroAlterado: number | null;
};

export type ParteDoPreco = { chave: string; rotulo: string; valor: number };

export type ResultadoCalculadora = {
  bloqueado: boolean;
  motivoBloqueio?: string;
  modoAplicado: ModoIbsCbs;
  credito: number;
  custoLiquido: number;
  custoAjustado: number;
  despesasFixas: number;
  despesasVariaveis: number;
  tributosDentro: { total: number; sugerido: number; alterado: boolean; composicao: ComposicaoDentro };
  lucro: number;
  markupDivisor: number;
  precoBase: number;
  aliquotaPorFora: number;
  tributosPorFora: number;
  precoFinal: number;
  /** Onde vai cada real do preço final (soma = preço final). */
  partes: ParteDoPreco[];
  avisos: string[];
};

const limitar = (valor: number, min: number, max: number) => Math.min(max, Math.max(min, Number.isFinite(valor) ? valor : 0));

export function calcularPreco(e: EntradaCalculadora): ResultadoCalculadora {
  const avisos: string[] = [];
  const modoAplicado = e.regime === 'SIMPLES' ? modoEfetivo(e.modo, e.ano) : e.modo;
  const ctx = { regime: e.regime, modo: modoAplicado, ano: e.ano };

  // 1. Crédito e custo líquido
  const porFora = aliquotaPorFora({ ...ctx, redutor: e.redutor }) / 100;
  let credito = 0;
  if (temCredito(ctx)) {
    credito = e.estimarCredito ? (e.custoCompra * porFora) / (1 + porFora) : e.creditoNota;
    if (e.estimarCredito) avisos.push('Crédito estimado supondo fornecedor no regime regular. Fornecedor do Simples gera crédito só do que pagou no DAS.');
  }
  credito = limitar(credito, 0, e.custoCompra);
  const custoLiquido = e.custoCompra - credito;

  // 2. Perda limitada a 0–100% e aplicada sobre o custo (não sobre o preço)
  const perda = limitar(e.perda, 0, 100);
  if (perda !== e.perda) avisos.push('A perda foi limitada ao intervalo de 0% a 100%.');
  const custoAjustado = custoLiquido * (1 + perda / 100);

  // 3. Tributos por dentro, com sugestão e possível valor digitado pelo lojista
  const sugestao = tributosPorDentro({ ...ctx, rbt12: e.rbt12, icmsSt: e.icmsSt });
  avisos.push(...sugestao.avisos);
  // Tolerância de meio centésimo: o campo mostra 2 casas, então "6,08" equivale à sugestão de 6,0756%.
  const alterado = e.tributosDentroAlterado != null && Math.abs(e.tributosDentroAlterado - sugestao.total) >= 0.005;
  const tributosDentro = alterado ? limitar(e.tributosDentroAlterado!, 0, 100) : sugestao.total;

  // 4. Markup divisor
  const despesasFixas = e.faturamentoMensal > 0 ? (e.despesasFixasMensais / e.faturamentoMensal) * 100 : 0;
  if (e.despesasFixasMensais > 0 && !(e.faturamentoMensal > 0)) avisos.push('Informe o faturamento mensal para ratear as despesas fixas.');
  const despesasVariaveis = e.comissao + e.taxaCartao + e.embalagem + e.outros;
  const somaPercentuais = despesasFixas + despesasVariaveis + tributosDentro + e.lucro;
  const markupDivisor = 1 - somaPercentuais / 100;

  const p = parametroDoAno(e.ano);
  const aliquotaFora = porFora * 100 + (p.ibsCbsNoPreco ? Math.max(0, e.impostoSeletivo) : 0);
  const base = {
    modoAplicado, credito, custoLiquido, custoAjustado, despesasFixas, despesasVariaveis,
    tributosDentro: { total: tributosDentro, sugerido: sugestao.total, alterado, composicao: sugestao.composicao },
    lucro: e.lucro, markupDivisor, aliquotaPorFora: aliquotaFora, avisos,
  };

  if (markupDivisor <= 0) {
    return {
      ...base, bloqueado: true,
      motivoBloqueio: `Despesas, tributos e lucro somam ${somaPercentuais.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% do preço. Nenhum preço cobre isso: reduza algum percentual para continuar.`,
      precoBase: 0, tributosPorFora: 0, precoFinal: 0, partes: [],
    };
  }

  // 5. Preço base e preço final com CBS/IBS (e IS) por fora
  const precoBase = custoAjustado / markupDivisor;
  const precoFinal = precoBase * (1 + aliquotaFora / 100);
  const tributosPorFora = precoFinal - precoBase;
  if (aliquotaFora > 0 && (e.comissao > 0 || e.taxaCartao > 0)) {
    avisos.push('Comissão e taxa de cartão foram aplicadas sobre o preço base; a maquininha cobra sobre o preço final, com CBS/IBS.');
  }

  const partes: ParteDoPreco[] = [
    { chave: 'custo', rotulo: 'Custo do produto', valor: custoAjustado },
    { chave: 'fixas', rotulo: 'Despesas fixas', valor: (precoBase * despesasFixas) / 100 },
    { chave: 'variaveis', rotulo: 'Comissão, cartão e outros', valor: (precoBase * despesasVariaveis) / 100 },
    { chave: 'dentro', rotulo: 'Tributos por dentro', valor: (precoBase * tributosDentro) / 100 },
    { chave: 'lucro', rotulo: 'Lucro', valor: (precoBase * e.lucro) / 100 },
    { chave: 'fora', rotulo: 'CBS/IBS por fora', valor: tributosPorFora },
  ];

  return { ...base, bloqueado: false, precoBase, tributosPorFora, precoFinal, partes };
}
