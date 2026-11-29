// O que a Prisma sabe e o Sebrae não: as notas de compra, os fornecedores e os produtos da loja.
// Funções puras que transformam esses dados em respostas do simulador e em análises do resultado.

import {
  aliquotasDoAno, creditoDeCompra, simularAno,
  type Aliquotas, type Entrada, type LinhaReducao, type ResultadoAno, type TratamentoPreco,
} from './calculo.ts';
import { NCM_REDUCOES, REDUCOES, type CodigoReducao } from './parametros.ts';

export type FornecedorNota = { id: string; nome: string; simples: boolean };
export type ItemNota = { produtoId: string; descricao: string; ncm: string; quantidade: number; /** Valor total do item com frete, IPI e ST rateados (R$). */ valorTotal: number };
export type NotaCompra = {
  id: string; emitidaEm: string; fornecedor: FornecedorNota; itens: ItemNota[];
  /** Percentual informado nos dados fiscais da nota mockada. Zero é diferente de ausência. */
  aliquotaCreditoCbsSimples?: number | null;
};
export type ProdutoLoja = { id: string; descricao: string; ncm: string; precoVenda: number | null };
export type NotaVenda = { id: string; emitidaEm: string; valorTotal: number; destinatarioTipo?: 'CNPJ' | 'CPF' | null };
export type ResumoVendasEmpresas = { quantidadeNotas: number; total: number; totalEmpresas: number; percentual: number };

/** Participação das vendas próprias para CNPJ pelo valor vendido nas notas de saída. */
export function resumirVendasEmpresas(notas: NotaVenda[]): ResumoVendasEmpresas | null {
  if (!notas.length || notas.some((n) => !Number.isFinite(n.valorTotal) || n.valorTotal < 0
    || (n.destinatarioTipo !== 'CNPJ' && n.destinatarioTipo !== 'CPF'))) return null;
  const total = notas.reduce((s, n) => s + n.valorTotal, 0);
  if (!(total > 0)) return null;
  const totalEmpresas = notas.filter((n) => n.destinatarioTipo === 'CNPJ').reduce((s, n) => s + n.valorTotal, 0);
  return { quantidadeNotas: notas.length, total, totalEmpresas, percentual: totalEmpresas / total * 100 };
}

// ---------- Respostas vindas das notas ----------

/** Tipo de redução pelo NCM (prefixo mais longo da tabela), ou null para tributação integral. */
export function reducaoDoNcm(ncm: string): CodigoReducao | null {
  const limpo = ncm.replace(/\D/g, '');
  let achado: { prefixo: string; tipo: CodigoReducao } | null = null;
  for (const r of NCM_REDUCOES) if (limpo.startsWith(r.prefixo) && (!achado || r.prefixo.length > achado.prefixo.length)) achado = r;
  return achado?.tipo ?? null;
}

export type ResumoNotas = {
  quantidadeNotas: number;
  quantidadeFornecedores: number;
  inicio: string;
  fim: string;
  /** Meses distintos com nota no período. */
  meses: number;
  total: number;
  comprasMensais: number;
  /** % do faturamento mensal gasto em compras (média dos meses com nota). */
  comprasPercentual: number | null;
  /** % das compras vindas de fornecedores do Simples tradicional. */
  fornecedorSimplesPercentual: number;
  /** Média ponderada pelas compras do Simples; null quando faltar o dado em alguma nota. */
  creditoFornecedorSimplesPercentual: number | null;
  notasComCreditoSimples: number;
  /** Compras com redução pelo NCM, em % das compras. */
  comprasReduzidas: LinhaReducao[];
  /** Quanto se comprou de cada fornecedor no período, do maior para o menor. */
  fornecedores: { fornecedor: FornecedorNota; valor: number; percentual: number; notas: number }[];
  /** Produtos cujo NCM tem redução de IBS e CBS. */
  itensReduzidos: { produtoId: string; descricao: string; ncm: string; tipo: CodigoReducao; valor: number }[];
  quantidadeProdutos: number;
};

const mesDe = (data: string) => data.slice(0, 7);

export function resumirNotas(notas: NotaCompra[], faturamentoMensal: number | undefined): ResumoNotas | null {
  if (!notas.length) return null;
  const itens = notas.flatMap((n) => n.itens.map((i) => ({ ...i, simples: n.fornecedor.simples })));
  const total = itens.reduce((s, i) => s + i.valorTotal, 0);
  if (!(total > 0)) return null;
  const meses = new Set(notas.map((n) => mesDe(n.emitidaEm))).size;
  const datas = notas.map((n) => n.emitidaEm.slice(0, 10)).sort();
  const comprasMensais = total / meses;
  const simples = itens.filter((i) => i.simples).reduce((s, i) => s + i.valorTotal, 0);
  const notasSimples = notas.filter((n) => n.fornecedor.simples && n.itens.some((i) => i.valorTotal > 0));
  const notasComCredito = notasSimples.filter((n) => n.aliquotaCreditoCbsSimples != null
    && Number.isFinite(n.aliquotaCreditoCbsSimples) && n.aliquotaCreditoCbsSimples >= 0 && n.aliquotaCreditoCbsSimples <= 100);
  const creditoFornecedorSimplesPercentual = simples > 0 && notasComCredito.length === notasSimples.length
    ? notasComCredito.reduce((s, n) => s + n.itens.reduce((v, i) => v + i.valorTotal, 0) * n.aliquotaCreditoCbsSimples!, 0) / simples
    : null;
  const porTipo = new Map<CodigoReducao, number>();
  const porProduto = new Map<string, { produtoId: string; descricao: string; ncm: string; tipo: CodigoReducao; valor: number }>();
  for (const i of itens) {
    const tipo = reducaoDoNcm(i.ncm);
    if (!tipo) continue;
    porTipo.set(tipo, (porTipo.get(tipo) ?? 0) + i.valorTotal);
    const p = porProduto.get(i.produtoId) ?? { produtoId: i.produtoId, descricao: i.descricao, ncm: i.ncm, tipo, valor: 0 };
    p.valor += i.valorTotal;
    porProduto.set(i.produtoId, p);
  }
  const porFornecedor = new Map<string, { fornecedor: FornecedorNota; valor: number; percentual: number; notas: number }>();
  for (const n of notas) {
    const f = porFornecedor.get(n.fornecedor.id) ?? { fornecedor: n.fornecedor, valor: 0, percentual: 0, notas: 0 };
    f.valor += n.itens.reduce((s, i) => s + i.valorTotal, 0);
    f.notas += 1;
    porFornecedor.set(n.fornecedor.id, f);
  }
  const fornecedores = [...porFornecedor.values()].map((f) => ({ ...f, percentual: (f.valor / total) * 100 })).sort((a, b) => b.valor - a.valor);
  return {
    quantidadeNotas: notas.length,
    quantidadeFornecedores: new Set(notas.map((n) => n.fornecedor.id)).size,
    inicio: datas[0],
    fim: datas[datas.length - 1],
    meses,
    total,
    comprasMensais,
    comprasPercentual: faturamentoMensal && faturamentoMensal > 0 ? (comprasMensais / faturamentoMensal) * 100 : null,
    fornecedorSimplesPercentual: (simples / total) * 100,
    creditoFornecedorSimplesPercentual,
    notasComCreditoSimples: notasComCredito.length,
    comprasReduzidas: [...porTipo].map(([tipo, valor]) => ({ tipo, percentual: (valor / total) * 100 })),
    fornecedores,
    itensReduzidos: [...porProduto.values()].sort((a, b) => b.valor - a.valor),
    quantidadeProdutos: new Set(itens.map((i) => i.produtoId)).size,
  };
}

export type VendasEstimadas = {
  /** Vendas com redução, em % da receita estimada. */
  linhas: LinhaReducao[];
  itens: { produtoId: string; descricao: string; ncm: string; tipo: CodigoReducao; receita: number }[];
  receitaEstimada: number;
};

/**
 * Estima a parte da receita com regra própria: supõe que a loja vende o que compra,
 * ao preço de venda cadastrado (quantidade comprada × preço). Produtos sem preço ficam de fora.
 */
export function estimarVendasReduzidas(notas: NotaCompra[], produtos: ProdutoLoja[]): VendasEstimadas | null {
  const precos = new Map(produtos.map((p) => [p.id, p]));
  const porProduto = new Map<string, number>();
  for (const n of notas) for (const i of n.itens) porProduto.set(i.produtoId, (porProduto.get(i.produtoId) ?? 0) + i.quantidade);
  let receitaEstimada = 0;
  const itens: VendasEstimadas['itens'] = [];
  for (const [produtoId, quantidade] of porProduto) {
    const p = precos.get(produtoId);
    if (!p?.precoVenda) continue;
    const receita = quantidade * p.precoVenda;
    receitaEstimada += receita;
    const tipo = reducaoDoNcm(p.ncm);
    if (tipo) itens.push({ produtoId, descricao: p.descricao, ncm: p.ncm, tipo, receita });
  }
  if (!(receitaEstimada > 0)) return null;
  const porTipo = new Map<CodigoReducao, number>();
  for (const i of itens) porTipo.set(i.tipo, (porTipo.get(i.tipo) ?? 0) + i.receita);
  return {
    linhas: [...porTipo].map(([tipo, receita]) => ({ tipo, percentual: (receita / receitaEstimada) * 100 })),
    itens: itens.sort((a, b) => b.receita - a.receita),
    receitaEstimada,
  };
}

// ---------- Crédito por fornecedor ----------

export type CreditoFornecedor = {
  fornecedor: FornecedorNota;
  /** Compras anualizadas pelo período das notas. */
  comprasAnuais: number;
  credito: number;
  /** Crédito se as mesmas compras viessem de um fornecedor do regime regular. */
  creditoSeRegular: number;
};

function creditoDoItem(item: ItemNota, simples: boolean, creditoSimples: number, aliquotas: Aliquotas, tratamento: TratamentoPreco) {
  const tipo = reducaoDoNcm(item.ncm);
  const c = creditoDeCompra(item.valorTotal, tipo ? REDUCOES[tipo].reducao / 100 : 0, simples, creditoSimples, aliquotas, tratamento);
  return c.cbs + c.ibs;
}

/** Crédito de CBS e IBS que cada fornecedor gera no Simples híbrido, anualizado. */
export function creditoPorFornecedor(notas: NotaCompra[], creditoSimples: number, tratamento: TratamentoPreco, ano = 2027): CreditoFornecedor[] {
  const aliquotas = aliquotasDoAno(ano);
  const meses = Math.max(1, new Set(notas.map((n) => mesDe(n.emitidaEm))).size);
  const anualizar = 12 / meses;
  const mapa = new Map<string, CreditoFornecedor>();
  for (const n of notas) {
    const atual = mapa.get(n.fornecedor.id) ?? { fornecedor: n.fornecedor, comprasAnuais: 0, credito: 0, creditoSeRegular: 0 };
    for (const i of n.itens) {
      atual.comprasAnuais += i.valorTotal * anualizar;
      atual.credito += creditoDoItem(i, n.fornecedor.simples, creditoSimples, aliquotas, tratamento) * anualizar;
      atual.creditoSeRegular += creditoDoItem(i, false, creditoSimples, aliquotas, tratamento) * anualizar;
    }
    mapa.set(n.fornecedor.id, atual);
  }
  return [...mapa.values()].sort((a, b) => b.comprasAnuais - a.comprasAnuais);
}

export type OfertaProduto = { fornecedor: FornecedorNota; custoUnitario: number; creditoUnitario: number; custoLiquido: number; data: string };
export type TrocaFornecedor = { produtoId: string; descricao: string; atual: OfertaProduto; melhor: OfertaProduto; ganhoUnitario: number };

/** Última compra de cada fornecedor por produto: no híbrido, o custo que pesa é o custo menos o crédito. */
export function ofertasPorProduto(notas: NotaCompra[], creditoSimples: number, tratamento: TratamentoPreco, ano = 2027): Map<string, { descricao: string; ncm: string; ofertas: OfertaProduto[] }> {
  const aliquotas = aliquotasDoAno(ano);
  const mapa = new Map<string, { descricao: string; ncm: string; ofertas: OfertaProduto[] }>();
  for (const n of [...notas].sort((a, b) => a.emitidaEm.localeCompare(b.emitidaEm))) {
    for (const i of n.itens) {
      if (!(i.quantidade > 0)) continue;
      const produto = mapa.get(i.produtoId) ?? { descricao: i.descricao, ncm: i.ncm, ofertas: [] };
      const custoUnitario = i.valorTotal / i.quantidade;
      const creditoUnitario = creditoDoItem({ ...i, valorTotal: custoUnitario }, n.fornecedor.simples, creditoSimples, aliquotas, tratamento);
      const oferta = { fornecedor: n.fornecedor, custoUnitario, creditoUnitario, custoLiquido: custoUnitario - creditoUnitario, data: n.emitidaEm };
      produto.ofertas = [...produto.ofertas.filter((o) => o.fornecedor.id !== n.fornecedor.id), oferta];
      mapa.set(i.produtoId, produto);
    }
  }
  return mapa;
}

/** Produtos em que comprar de outro fornecedor já usado baixaria o custo líquido no híbrido. */
export function trocasDeFornecedor(notas: NotaCompra[], creditoSimples: number, tratamento: TratamentoPreco, ano = 2027): TrocaFornecedor[] {
  const trocas: TrocaFornecedor[] = [];
  for (const [produtoId, p] of ofertasPorProduto(notas, creditoSimples, tratamento, ano)) {
    if (p.ofertas.length < 2) continue;
    const atual = [...p.ofertas].sort((a, b) => b.data.localeCompare(a.data))[0];
    const melhor = [...p.ofertas].sort((a, b) => a.custoLiquido - b.custoLiquido)[0];
    if (melhor.fornecedor.id === atual.fornecedor.id) continue;
    const ganhoUnitario = atual.custoLiquido - melhor.custoLiquido;
    if (ganhoUnitario > 0.005) trocas.push({ produtoId, descricao: p.descricao, atual, melhor, ganhoUnitario });
  }
  return trocas.sort((a, b) => b.ganhoUnitario - a.ganhoUnitario);
}

// ---------- Preço e margem por produto ----------

export type MargemCenario = { preco: number; imposto: number; margem: number; margemPercentual: number };
export type MargemProduto = {
  produtoId: string;
  descricao: string;
  custo: number;
  tradicional: MargemCenario;
  /** Híbrido mantendo o preço de venda: CBS e IBS saem da margem. */
  hibridoMantendo: MargemCenario;
  /** Híbrido repassando CBS e IBS: o preço ao cliente sobe. */
  hibridoRepassando: MargemCenario;
};

const cenario = (preco: number, custo: number, imposto: number): MargemCenario =>
  ({ preco, imposto, margem: preco - custo - imposto, margemPercentual: preco > 0 ? ((preco - custo - imposto) / preco) * 100 : 0 });

/**
 * Margem por unidade em cada opção, com o último custo de compra.
 * Tradicional: DAS efetivo da loja sobre o preço. Híbrido: DAS residual + CBS e IBS da venda menos o crédito da compra.
 */
export function margemPorProduto(
  produtos: ProdutoLoja[], notas: NotaCompra[], ano: ResultadoAno, rbt12: number, creditoSimples: number,
): MargemProduto[] {
  if (!(rbt12 > 0)) return [];
  const das = ano.tradicional.total / rbt12;
  const residual = ano.hibrido.dasResidual / rbt12;
  const al = ano.aliquotas;
  const ofertasManter = ofertasPorProduto(notas, creditoSimples, 'MANTER', ano.ano);
  const ofertasRepassar = ofertasPorProduto(notas, creditoSimples, 'REPASSAR', ano.ano);
  const lista: MargemProduto[] = [];
  for (const p of produtos) {
    const manter = ofertasManter.get(p.id);
    const repassar = ofertasRepassar.get(p.id);
    if (!p.precoVenda || !manter || !repassar) continue;
    const ultima = (o: OfertaProduto[]) => [...o].sort((a, b) => b.data.localeCompare(a.data))[0];
    const om = ultima(manter.ofertas);
    const or = ultima(repassar.ofertas);
    const tipo = reducaoDoNcm(p.ncm);
    const a = ((al.cbs + al.ibs) * (1 - (tipo ? REDUCOES[tipo].reducao / 100 : 0))) / 100;
    const P = p.precoVenda;
    const debitoMantendo = (P / (1 + a)) * a;
    const precoRepassando = P * (1 + a);
    lista.push({
      produtoId: p.id,
      descricao: p.descricao,
      custo: om.custoUnitario,
      tradicional: cenario(P, om.custoUnitario, P * das),
      hibridoMantendo: cenario(P, om.custoUnitario, P * residual + debitoMantendo - om.creditoUnitario),
      hibridoRepassando: cenario(precoRepassando, or.custoUnitario, P * residual + P * a - or.creditoUnitario),
    });
  }
  return lista;
}

// ---------- Ponto de virada ----------

export type PontoCurva = { x: number; tradicional: number; hibrido: number };
export type Virada = { curva: PontoCurva[]; virada: number | null; sempreCompensa: boolean };

function viradaPor(entrada: Entrada, ano: number, aplicar: (x: number) => Entrada, passos = 50): Virada {
  const dif = (x: number) => simularAno(aplicar(x), ano).diferenca;
  const curva = Array.from({ length: passos + 1 }, (_, i) => {
    const x = (i * 100) / passos;
    const r = simularAno(aplicar(x), ano);
    return { x, tradicional: r.tradicional.total, hibrido: r.hibrido.total };
  });
  if (dif(0) <= 0) return { curva, virada: 0, sempreCompensa: true };
  if (dif(100) > 0) return { curva, virada: null, sempreCompensa: false };
  let lo = 0;
  let hi = 100;
  for (let i = 0; i < 60; i++) {
    const meio = (lo + hi) / 2;
    if (dif(meio) > 0) lo = meio; else hi = meio;
  }
  return { curva, virada: hi, sempreCompensa: false };
}

/** A partir de que % do faturamento em compras (mesmo mix) o híbrido custa igual ou menos que o tradicional. */
export function viradaPorCompras(entrada: Entrada, ano = 2027): Virada {
  return viradaPor(entrada, ano, (x) => ({ ...entrada, comprasPercentual: x }));
}

/** A partir de que % das compras vindas de fornecedores do regime regular o híbrido compensa. */
export function viradaPorFornecedorRegular(entrada: Entrada, ano = 2027): Virada {
  return viradaPor(entrada, ano, (x) => ({ ...entrada, comprasFornecedorSimples: 100 - x }), 20);
}
