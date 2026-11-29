// Pré-preenchimento da calculadora a partir das notas (mock-notas.json).
// Equivale ao GET /produtos/{id}/pre-preenchimento + GET /produtos/{id}/mercado da especificação.

import { precoDeMercado, type NotaSaidaMercado, type PrecoMercado } from './mercado.ts';
import type { CodigoRedutor, ModoIbsCbs, Regime } from './tributos.ts';

export type MockNotas = {
  lojista: { cnpj: string; regime: string; crt: number; modoIbsCbs: string; uf: string; municipio: string; rbt12: number };
  produto: { gtin: string; ncm: string; descricao: string; codigoRedutor: string };
  notasEntrada: { modelo: string; emitenteCnpj: string; dataEmissao: string; itens: { gtin: string; quantidade: number; valorUnitario: number; freteRateado?: number; ipi?: number; icmsSt?: number; cbs?: number; ibs?: number }[] }[];
  notasSaidaProprias: { modelo: string; dataEmissao: string; gtin: string; quantidade: number; valorUnitario: number; desconto?: number; meioPagamento: string }[];
  notasSaidaMercado: NotaSaidaMercado[];
};

/** Municípios da Grande Vitória usados como região do preço de mercado. */
export const REGIAO_GRANDE_VITORIA = ['Vitória', 'Vila Velha', 'Serra', 'Cariacica', 'Viana', 'Guarapari', 'Fundão'];

const MEIOS: Record<string, string> = {
  CARTAO_CREDITO: 'Cartão de crédito', CARTAO_DEBITO: 'Cartão de débito', PIX: 'Pix', DINHEIRO: 'Dinheiro',
};

export type PrePreenchimento = {
  loja: { cnpj: string; regime: Regime; modo: ModoIbsCbs; uf: string; municipio: string; rbt12: number; faturamentoMensal: number };
  produto: { gtin: string; ncm: string; descricao: string; redutor: CodigoRedutor };
  compra: { data: string; fornecedor: string; quantidade: number; valorUnitario: number; frete: number; ipi: number; icmsSt: number; custoUnitario: number; creditoUnitario: number } | null;
  vendas: { precoAtual: number | null; ultimaVenda: string | null; quantidade: number; faturamento: number; meios: { meio: string; quantidade: number }[] };
  mercado: PrecoMercado;
  dataReferencia: string;
};

const REGIMES: Record<string, Regime> = { MEI: 'MEI', SIMPLES: 'SIMPLES', PRESUMIDO: 'PRESUMIDO', REAL: 'REAL' };
const REDUTORES: CodigoRedutor[] = ['PADRAO', 'REDUCAO_60', 'REDUCAO_30', 'CESTA_BASICA'];
const centavos = (v: number) => Math.round(v * 100) / 100;

export function prePreencher(mock: MockNotas): PrePreenchimento {
  const { lojista, produto } = mock;
  const datas = [...mock.notasSaidaMercado.map((n) => n.dataEmissao), ...mock.notasSaidaProprias.map((n) => n.dataEmissao), ...mock.notasEntrada.map((n) => n.dataEmissao)];
  const dataReferencia = datas.sort().at(-1) ?? new Date().toISOString().slice(0, 10);

  // Custo de aquisição: última NF-e de entrada do item (valor + frete + IPI + ICMS-ST rateados por unidade).
  const entradas = mock.notasEntrada
    .flatMap((nota) => nota.itens.filter((i) => i.gtin === produto.gtin).map((item) => ({ nota, item })))
    .sort((a, b) => b.nota.dataEmissao.localeCompare(a.nota.dataEmissao));
  const ultima = entradas[0];
  const compra = ultima ? {
    data: ultima.nota.dataEmissao,
    fornecedor: ultima.nota.emitenteCnpj,
    quantidade: ultima.item.quantidade,
    valorUnitario: ultima.item.valorUnitario,
    frete: ultima.item.freteRateado ?? 0,
    ipi: ultima.item.ipi ?? 0,
    icmsSt: ultima.item.icmsSt ?? 0,
    custoUnitario: centavos(ultima.item.valorUnitario + (ultima.item.freteRateado ?? 0) + (ultima.item.ipi ?? 0) + (ultima.item.icmsSt ?? 0)),
    creditoUnitario: centavos((ultima.item.cbs ?? 0) + (ultima.item.ibs ?? 0)),
  } : null;

  // Preço atual e quantidade vendida: NFC-e e NF-e de saída da própria loja (valor líquido de desconto).
  const proprias = mock.notasSaidaProprias.filter((n) => n.gtin === produto.gtin).sort((a, b) => b.dataEmissao.localeCompare(a.dataEmissao));
  const liquido = (n: MockNotas['notasSaidaProprias'][number]) => n.valorUnitario - (n.desconto ?? 0) / n.quantidade;
  const meios = new Map<string, number>();
  proprias.forEach((n) => meios.set(MEIOS[n.meioPagamento] ?? n.meioPagamento, (meios.get(MEIOS[n.meioPagamento] ?? n.meioPagamento) ?? 0) + n.quantidade));

  return {
    loja: {
      cnpj: lojista.cnpj,
      regime: REGIMES[lojista.regime] ?? 'SIMPLES',
      modo: lojista.modoIbsCbs === 'REGIME_REGULAR' ? 'REGIME_REGULAR' : 'DENTRO_DAS',
      uf: lojista.uf, municipio: lojista.municipio, rbt12: lojista.rbt12,
      faturamentoMensal: centavos(lojista.rbt12 / 12),
    },
    produto: {
      gtin: produto.gtin, ncm: produto.ncm, descricao: produto.descricao,
      redutor: REDUTORES.includes(produto.codigoRedutor as CodigoRedutor) ? produto.codigoRedutor as CodigoRedutor : 'PADRAO',
    },
    compra,
    vendas: {
      precoAtual: proprias[0] ? centavos(proprias[0].valorUnitario) : null,
      ultimaVenda: proprias[0]?.dataEmissao ?? null,
      quantidade: proprias.reduce((s, n) => s + n.quantidade, 0),
      faturamento: centavos(proprias.reduce((s, n) => s + liquido(n) * n.quantidade, 0)),
      meios: [...meios.entries()].map(([meio, quantidade]) => ({ meio, quantidade })),
    },
    mercado: precoDeMercado(mock.notasSaidaMercado, { gtin: produto.gtin, cnpjProprio: lojista.cnpj, dataReferencia, municipios: REGIAO_GRANDE_VITORIA }),
    dataReferencia,
  };
}
