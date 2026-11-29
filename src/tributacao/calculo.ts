// Cálculo da Consulta tributária: Simples tradicional x Simples híbrido, 2027 a 2033.
// Funções puras, sem React. Nenhuma etapa interna é arredondada: só a interface arredonda ao exibir.
// Percentuais entram e saem em pontos percentuais (11,2 = 11,2%).

import {
  ANEXOS, ANOS_PROJECAO, CBS_REFERENCIA, FATOR_R_MINIMO, FRACAO_IBS, FRACAO_ICMS_ISS, IBS_REFERENCIA, IBS_TESTE,
  LIMITE_EPP, LIMITE_ME, PRAZOS, REDUCAO_CBS_PONTOS, REDUCOES, SUBLIMITE, TETO_MEI,
  type Anexo, type CodigoReducao, type Faixa, type Prazo,
} from './parametros.ts';

export type Porte = 'ME' | 'EPP';
export type TratamentoPreco = 'MANTER' | 'REPASSAR';
export type Atividade = { cnae?: string; descricao?: string; anexo: Anexo; faturamentoMensal: number };
/** Tipo com alíquota reduzida e sua participação (% das compras ou % da receita). */
export type LinhaReducao = { tipo: CodigoReducao; percentual: number };

export type Entrada = {
  porte: Porte;
  atividades: Atividade[];
  folhaMensal: number;
  /** % do faturamento gasto com compras de mercadorias e insumos. */
  comprasPercentual: number;
  /** % das compras feitas de fornecedores do Simples tradicional. */
  comprasFornecedorSimples: number;
  /** Crédito de CBS de compra de fornecedor do Simples tradicional, em % do valor da compra. */
  creditoFornecedorSimples: number;
  comprasReduzidas: LinhaReducao[];
  /** % das vendas para empresas (CNPJ). Só contexto. */
  vendasEmpresas: number;
  vendasReduzidas: LinhaReducao[];
  tratamentoPreco: TratamentoPreco;
};

export type ComposicaoDas = { total: number; cbs: number; icmsIss: number; demais: number };

export type Tradicional = {
  das: number;
  /** Parcela de CBS dentro do DAS (PIS + Cofins até a nova repartição). */
  cbsDentro: number;
  /** ICMS ou ISS dentro do DAS, já com a fração do ano. */
  icmsIssDentro: number;
  /** Parcela de ICMS/ISS que vira IBS dentro do DAS a partir de 2029 (premissa). */
  ibsDentro: number;
  demais: number;
  total: number;
};

export type Tributo = { debito: number; credito: number; aPagar: number; saldoCredor: number };

export type Hibrido = {
  dasResidual: number;
  icmsIssDentro: number;
  demais: number;
  cbs: Tributo;
  ibs: Tributo;
  total: number;
};

export type Aliquotas = { cbs: number; ibs: number; fracaoIcmsIss: number; fracaoIbs: number };

export type ResultadoAno = {
  ano: number;
  aliquotas: Aliquotas;
  tradicional: Tradicional;
  hibrido: Hibrido;
  /** Híbrido menos tradicional: positivo = híbrido custa mais. */
  diferenca: number;
};

export type Alerta = { tipo: 'porte' | 'escopo' | 'coerencia' | 'fatorR' | 'percentuais'; texto: string };

export type ResultadoAtividade = Atividade & { faixa: number; aliquotaEfetiva: number; das: ComposicaoDas };

export type Resultado = {
  rbt12: number;
  receitaAnual: number;
  comprasAnuais: number;
  fatorR: number | null;
  atividades: ResultadoAtividade[];
  anos: ResultadoAno[];
  /** Opção com menor imposto em 2027. */
  recomendada: 'TRADICIONAL' | 'HIBRIDO' | 'EMPATE';
  aliquotaEfetivaTradicional: number;
  aliquotaEfetivaHibrido: number;
  alertas: Alerta[];
};

// ---------- Simples Nacional ----------

/** Faixa (1 a 6) e dados da faixa do anexo para a RBT12. Acima do limite da EPP, usa a última faixa. */
export function faixaDoAnexo(anexo: Anexo, rbt12: number): { numero: number; faixa: Faixa } {
  const faixas = ANEXOS[anexo].faixas;
  const indice = faixas.findIndex((f) => rbt12 <= f.ate);
  const i = indice === -1 ? faixas.length - 1 : indice;
  return { numero: i + 1, faixa: faixas[i] };
}

/** Alíquota efetiva (%) = (RBT12 × nominal − parcela a deduzir) / RBT12. Com RBT12 zero, vale a nominal da faixa 1. */
export function aliquotaEfetiva(anexo: Anexo, rbt12: number): number {
  const { faixa } = faixaDoAnexo(anexo, rbt12);
  if (!(rbt12 > 0)) return faixa.aliquota;
  return ((rbt12 * faixa.aliquota) / 100 - faixa.deduzir) / rbt12 * 100;
}

/** DAS anual de uma atividade = faturamento mensal × alíquota efetiva × 12. */
export function dasAnual(atividade: Atividade, rbt12: number): number {
  return (atividade.faturamentoMensal * aliquotaEfetiva(atividade.anexo, rbt12)) / 100 * 12;
}

/** Repartição do DAS: CBS = PIS + Cofins; ICMS/ISS; demais = IRPJ + CSLL + CPP + IPI. */
export function repartirDas(atividade: Atividade, rbt12: number): ComposicaoDas {
  const total = dasAnual(atividade, rbt12);
  const r = faixaDoAnexo(atividade.anexo, rbt12).faixa.reparticao;
  return {
    total,
    cbs: (total * (r.pis + r.cofins)) / 100,
    icmsIss: (total * (r.icms + r.iss)) / 100,
    demais: (total * (r.irpj + r.csll + r.cpp + r.ipi)) / 100,
  };
}

// ---------- IBS e CBS por fora ----------

/** Alíquotas cobradas no ano (%), já com a redução da CBS e a fração de transição do IBS. */
export function aliquotasDoAno(ano: number): Aliquotas {
  const fracaoIbs = FRACAO_IBS[ano] ?? 0;
  const cbs = (CBS_REFERENCIA[ano] ?? CBS_REFERENCIA[2027]) - (REDUCAO_CBS_PONTOS[ano] ?? 0);
  const ibs = fracaoIbs > 0 ? IBS_REFERENCIA * fracaoIbs : IBS_TESTE;
  return { cbs, ibs, fracaoIcmsIss: FRACAO_ICMS_ISS[ano] ?? 0, fracaoIbs };
}

/** Distribui 100% entre as linhas reduzidas e o restante integral. Acima de 100%, as linhas são reescaladas. */
function distribuir(linhas: LinhaReducao[]): { reducao: number; fracao: number }[] {
  const validas = linhas.filter((l) => l.percentual > 0);
  const soma = validas.reduce((s, l) => s + l.percentual, 0);
  const escala = soma > 100 ? 100 / soma : 1;
  const partes = validas.map((l) => ({ reducao: REDUCOES[l.tipo].reducao / 100, fracao: (l.percentual * escala) / 100 }));
  const resto = 1 - partes.reduce((s, p) => s + p.fracao, 0);
  if (resto > 0) partes.push({ reducao: 0, fracao: resto });
  return partes;
}

/**
 * Base de cálculo de um valor (receita ou compra).
 * MANTER: o tributo está embutido no preço, base = valor / (1 + CBS + IBS do tipo), pois IBS e CBS não integram a própria base.
 * REPASSAR: base = valor informado.
 */
export function base(valor: number, aliquotaCombinada: number, tratamento: TratamentoPreco): number {
  return tratamento === 'MANTER' ? valor / (1 + aliquotaCombinada / 100) : valor;
}

/** Débito de CBS e de IBS: soma, por tipo de venda, de base × alíquota × (1 − redução). */
export function debitoCbsIbs(receita: number, vendasReduzidas: LinhaReducao[], aliquotas: Aliquotas, tratamento: TratamentoPreco): { cbs: number; ibs: number } {
  let cbs = 0;
  let ibs = 0;
  for (const p of distribuir(vendasReduzidas)) {
    const fator = 1 - p.reducao;
    const b = base(receita * p.fracao, (aliquotas.cbs + aliquotas.ibs) * fator, tratamento);
    cbs += (b * aliquotas.cbs * fator) / 100;
    ibs += (b * aliquotas.ibs * fator) / 100;
  }
  return { cbs, ibs };
}

/**
 * Crédito de CBS e de IBS das compras.
 * Fornecedor do regime regular ou do híbrido: base × alíquota × (1 − redução), mesma regra de base das vendas.
 * Fornecedor do Simples tradicional: valor × crédito limitado (parcela de CBS no DAS dele) × (1 − redução).
 * O IBS recolhido no DAS do fornecedor do Simples não é estimado (premissa conservadora).
 */
export function creditoCompras(
  compras: number, comprasReduzidas: LinhaReducao[], fornecedorSimples: number, creditoSimples: number,
  aliquotas: Aliquotas, tratamento: TratamentoPreco,
): { cbs: number; ibs: number } {
  const fracaoSimples = Math.min(1, Math.max(0, fornecedorSimples / 100));
  let cbs = 0;
  let ibs = 0;
  for (const p of distribuir(comprasReduzidas)) {
    const valor = compras * p.fracao;
    const regular = creditoDeCompra(valor * (1 - fracaoSimples), p.reducao, false, creditoSimples, aliquotas, tratamento);
    const simples = creditoDeCompra(valor * fracaoSimples, p.reducao, true, creditoSimples, aliquotas, tratamento);
    cbs += regular.cbs + simples.cbs;
    ibs += regular.ibs + simples.ibs;
  }
  return { cbs, ibs };
}

/** Crédito de uma compra. `reducao` em fração (0,6 = 60%). Fornecedor do Simples: só a CBS limitada. */
export function creditoDeCompra(
  valor: number, reducao: number, fornecedorSimples: boolean, creditoSimples: number, aliquotas: Aliquotas, tratamento: TratamentoPreco,
): { cbs: number; ibs: number } {
  const fator = 1 - reducao;
  if (fornecedorSimples) return { cbs: (valor * creditoSimples * fator) / 100, ibs: 0 };
  const b = base(valor, (aliquotas.cbs + aliquotas.ibs) * fator, tratamento);
  return { cbs: (b * aliquotas.cbs * fator) / 100, ibs: (b * aliquotas.ibs * fator) / 100 };
}

function apurar(debito: number, credito: number): Tributo {
  return { debito, credito, aPagar: Math.max(0, debito - credito), saldoCredor: Math.max(0, credito - debito) };
}

// ---------- Simulação ----------

const somaDas = (lista: ComposicaoDas[]): ComposicaoDas =>
  lista.reduce((s, d) => ({ total: s.total + d.total, cbs: s.cbs + d.cbs, icmsIss: s.icmsIss + d.icmsIss, demais: s.demais + d.demais }), { total: 0, cbs: 0, icmsIss: 0, demais: 0 });

export const rbt12De = (atividades: Atividade[]) => atividades.reduce((s, a) => s + Math.max(0, a.faturamentoMensal), 0) * 12;

/** Os dois cenários num ano. */
export function simularAno(entrada: Entrada, ano: number): ResultadoAno {
  const rbt12 = rbt12De(entrada.atividades);
  const das = somaDas(entrada.atividades.map((a) => repartirDas(a, rbt12)));
  const aliquotas = aliquotasDoAno(ano);
  const receita = rbt12;
  const compras = (receita * Math.max(0, entrada.comprasPercentual)) / 100;

  // Tradicional: o DAS total se mantém; de 2029 em diante a parcela de ICMS/ISS passa a IBS na mesma proporção (premissa).
  const icmsIssDentro = das.icmsIss * aliquotas.fracaoIcmsIss;
  const tradicional: Tradicional = {
    das: das.total, cbsDentro: das.cbs, icmsIssDentro, ibsDentro: das.icmsIss - icmsIssDentro, demais: das.demais, total: das.total,
  };

  // Híbrido: sai a CBS do DAS e a parcela de ICMS/ISS cai na fração do ano; IBS e CBS por fora com crédito.
  const debito = debitoCbsIbs(receita, entrada.vendasReduzidas, aliquotas, entrada.tratamentoPreco);
  const credito = creditoCompras(compras, entrada.comprasReduzidas, entrada.comprasFornecedorSimples, entrada.creditoFornecedorSimples, aliquotas, entrada.tratamentoPreco);
  const cbs = apurar(debito.cbs, credito.cbs);
  const ibs = apurar(debito.ibs, credito.ibs);
  const dasResidual = das.demais + icmsIssDentro;
  const hibrido: Hibrido = { dasResidual, icmsIssDentro, demais: das.demais, cbs, ibs, total: dasResidual + cbs.aPagar + ibs.aPagar };

  return { ano, aliquotas, tradicional, hibrido, diferenca: hibrido.total - tradicional.total };
}

const moeda = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const pct = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';
const minusculo = (s: string) => s.toLocaleLowerCase('pt-BR');

/** Alertas de coerência: aparecem no resultado sem bloquear. */
export function alertasCoerencia(entrada: Entrada, rbt12: number, fatorR: number | null): Alerta[] {
  const alertas: Alerta[] = [];
  if (rbt12 > LIMITE_EPP) {
    alertas.push({ tipo: 'porte', texto: `A receita de 12 meses (${moeda(rbt12)}) passa do limite do Simples Nacional (${moeda(LIMITE_EPP)}). Procure o contador: a empresa sairia do Simples.` });
  } else if (entrada.porte === 'ME' && rbt12 > LIMITE_ME) {
    alertas.push({ tipo: 'porte', texto: `Você informou ME, mas a receita de 12 meses (${moeda(rbt12)}) passa do limite da ME (${moeda(LIMITE_ME)}). Com esse faturamento, a empresa seria EPP.` });
  } else if (entrada.porte === 'EPP' && rbt12 > 0 && rbt12 <= LIMITE_ME) {
    alertas.push({ tipo: 'porte', texto: `Você informou EPP, mas a receita de 12 meses (${moeda(rbt12)}) cabe no limite da ME (${moeda(LIMITE_ME)}).` });
  }
  if (rbt12 > SUBLIMITE) {
    alertas.push({ tipo: 'escopo', texto: `A receita de 12 meses passa do sublimite de ${moeda(SUBLIMITE)}. Acima dele, ICMS e ISS saem do DAS, e isso está fora do escopo deste simulador.` });
  }

  const somaCompras = entrada.comprasReduzidas.reduce((s, l) => s + Math.max(0, l.percentual), 0);
  const somaVendas = entrada.vendasReduzidas.reduce((s, l) => s + Math.max(0, l.percentual), 0);
  if (somaCompras > 100) alertas.push({ tipo: 'percentuais', texto: `As compras com alíquota reduzida somam ${pct(somaCompras)}. Os percentuais foram ajustados para fechar 100%.` });
  if (somaVendas > 100) alertas.push({ tipo: 'percentuais', texto: `As vendas com regra própria somam ${pct(somaVendas)}. Os percentuais foram ajustados para fechar 100%.` });

  const comercio = entrada.atividades.some((a) => a.anexo === 'I');
  if (comercio && somaCompras > 50 && somaVendas === 0) {
    const principal = [...entrada.comprasReduzidas].sort((a, b) => b.percentual - a.percentual)[0];
    const reducao = REDUCOES[principal.tipo];
    const compras = entrada.comprasReduzidas.length === 1 ? `${pct(Math.min(100, principal.percentual))} das compras são ${minusculo(reducao.nome)}` : `${pct(Math.min(100, somaCompras))} das compras têm alíquota reduzida`;
    const efeito = entrada.comprasReduzidas.length === 1 && reducao.reducao === 100 ? 'as vendas também têm alíquota zero' : 'as vendas também têm alíquota reduzida';
    alertas.push({ tipo: 'coerencia', texto: `Você informou que ${compras}, mas que nenhuma venda tem regra própria. Se você revende esses produtos, ${efeito}.` });
  }

  if (fatorR != null && entrada.atividades.some((a) => a.anexo === 'III') && fatorR < FATOR_R_MINIMO) {
    alertas.push({ tipo: 'fatorR', texto: `O Fator R (folha de 12 meses ÷ receita de 12 meses) é ${pct(fatorR * 100)}, abaixo de ${pct(FATOR_R_MINIMO * 100)}. Atividades do Anexo III que dependem do Fator R iriam para o Anexo V, que este simulador não cobre.` });
  }
  return alertas;
}

/** Simulação completa: 2027 e projeção até 2033. */
export function simular(entrada: Entrada): Resultado {
  const rbt12 = rbt12De(entrada.atividades);
  const atividades = entrada.atividades.map((a) => ({
    ...a, faixa: faixaDoAnexo(a.anexo, rbt12).numero, aliquotaEfetiva: aliquotaEfetiva(a.anexo, rbt12), das: repartirDas(a, rbt12),
  }));
  const anos = ANOS_PROJECAO.map((ano) => simularAno(entrada, ano));
  const ano2027 = anos[0];
  const recomendada = Math.abs(ano2027.diferenca) < 0.005 ? 'EMPATE' : ano2027.diferenca < 0 ? 'HIBRIDO' : 'TRADICIONAL';
  const fatorR = rbt12 > 0 ? (Math.max(0, entrada.folhaMensal) * 12) / rbt12 : null;
  const sobreReceita = (v: number) => (rbt12 > 0 ? (v / rbt12) * 100 : 0);
  return {
    rbt12,
    receitaAnual: rbt12,
    comprasAnuais: (rbt12 * Math.max(0, entrada.comprasPercentual)) / 100,
    fatorR,
    atividades,
    anos,
    recomendada,
    aliquotaEfetivaTradicional: sobreReceita(ano2027.tradicional.total),
    aliquotaEfetivaHibrido: sobreReceita(ano2027.hibrido.total),
    alertas: alertasCoerencia(entrada, rbt12, fatorR),
  };
}

// ---------- Datas ----------

const dataIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Texto do prazo de opção conforme a data do dispositivo. */
export function prazoNaData(data: Date): Prazo {
  const hoje = dataIso(data);
  return PRAZOS.find((p) => p.ate == null || hoje <= p.ate)!;
}

/** Teto de faturamento anual do MEI no ano. */
export function tetoMei(ano: number): number {
  const anos = Object.keys(TETO_MEI).map(Number).sort((a, b) => a - b);
  const vigente = anos.filter((a) => a <= ano).pop() ?? anos[0];
  return TETO_MEI[vigente];
}
