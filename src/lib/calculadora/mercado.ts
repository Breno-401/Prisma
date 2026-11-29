// Preço de mercado automático a partir de notas de saída (NFC-e e NF-e) de terceiros.
// Nunca expõe nome nem CNPJ de quem vendeu: só mínimo, mediana e máximo (LGPD e sigilo comercial).

export type NotaSaidaMercado = {
  modelo: string;
  emitenteCnpj: string;
  municipio?: string;
  dataEmissao: string;
  gtin: string;
  valorUnitario: number;
  desconto?: number;
};

export type PrecoMercado =
  | { situacao: 'ok'; minimo: number; mediana: number; maximo: number; amostra: number; emitentes: number; outliers: number[]; periodo: { de: string; ate: string } }
  | { situacao: 'insuficiente'; amostra: number; emitentes: number; motivo: string };

export const AMOSTRA_MINIMA = 5;
export const EMITENTES_MINIMOS = 3;
export const JANELA_DIAS = 30;

/** Quartil com interpolação linear (mesmo método do QUARTIL.INC do Excel). */
export function quartil(ordenados: number[], q: number) {
  const pos = (ordenados.length - 1) * q;
  const base = Math.floor(pos);
  const resto = pos - base;
  return ordenados[base + 1] !== undefined ? ordenados[base] + resto * (ordenados[base + 1] - ordenados[base]) : ordenados[base];
}

const dia = 86_400_000;
const centavos = (v: number) => Math.round(v * 100) / 100;

export function precoDeMercado(notas: NotaSaidaMercado[], { gtin, cnpjProprio, dataReferencia, municipios, janelaDias = JANELA_DIAS }: {
  gtin: string; cnpjProprio: string; dataReferencia: string; municipios?: string[]; janelaDias?: number;
}): PrecoMercado {
  const fim = new Date(`${dataReferencia}T23:59:59`).getTime();
  const inicio = fim - janelaDias * dia;
  const regiao = municipios?.map((m) => m.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase());

  // Regras 1 a 4: mesmo GTIN, região e janela, valor líquido de desconto, sem o próprio CNPJ.
  const validas = notas
    .filter((n) => n.gtin === gtin && n.emitenteCnpj !== cnpjProprio)
    .filter((n) => { const t = new Date(`${n.dataEmissao}T12:00:00`).getTime(); return t >= inicio && t <= fim; })
    .filter((n) => !regiao || (n.municipio != null && regiao.includes(n.municipio.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase())))
    .map((n) => ({ emitente: n.emitenteCnpj, valor: n.valorUnitario - (n.desconto ?? 0) }));

  const valores = validas.map((n) => n.valor).sort((a, b) => a - b);
  if (valores.length === 0) return { situacao: 'insuficiente', amostra: 0, emitentes: 0, motivo: 'Nenhuma venda deste produto na região nos últimos 30 dias.' };

  const q1 = quartil(valores, 0.25), q3 = quartil(valores, 0.75), iqr = q3 - q1;
  const inferior = q1 - 1.5 * iqr, superior = q3 + 1.5 * iqr;
  const dentro = validas.filter((n) => n.valor >= inferior && n.valor <= superior);
  const outliers = validas.filter((n) => n.valor < inferior || n.valor > superior).map((n) => centavos(n.valor));
  const amostra = dentro.length, emitentes = new Set(dentro.map((n) => n.emitente)).size;

  // Regra 5: amostra mínima de 5 notas de pelo menos 3 emitentes.
  if (amostra < AMOSTRA_MINIMA || emitentes < EMITENTES_MINIMOS) {
    return { situacao: 'insuficiente', amostra, emitentes, motivo: `Dados insuficientes: são precisas ${AMOSTRA_MINIMA} vendas de ${EMITENTES_MINIMOS} vendedores diferentes.` };
  }

  const ordenados = dentro.map((n) => n.valor).sort((a, b) => a - b);
  return {
    situacao: 'ok',
    minimo: centavos(ordenados[0]),
    mediana: centavos(quartil(ordenados, 0.5)),
    maximo: centavos(ordenados[ordenados.length - 1]),
    amostra, emitentes, outliers,
    periodo: { de: new Date(inicio).toISOString().slice(0, 10), ate: dataReferencia },
  };
}

export type FaixaMercado = 'ABAIXO_MEDIANA' | 'DENTRO_MERCADO' | 'ACIMA_MAXIMO';

/** Regra 7: as três faixas do Precifique, com mediana no lugar da média. */
export function classificarPreco(preco: number, mercado: Extract<PrecoMercado, { situacao: 'ok' }>): { faixa: FaixaMercado; mensagem: string } {
  if (preco < mercado.mediana) return { faixa: 'ABAIXO_MEDIANA', mensagem: 'Abaixo da mediana do mercado: pode vender mais, confira se o lucro compensa.' };
  if (preco <= mercado.maximo) return { faixa: 'DENTRO_MERCADO', mensagem: 'Acima da mediana, dentro do que o mercado pratica.' };
  return { faixa: 'ACIMA_MAXIMO', mensagem: 'Acima do maior preço do mercado: pode dificultar a venda.' };
}
