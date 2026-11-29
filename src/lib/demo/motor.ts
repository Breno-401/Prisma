// Motor de cálculo da demonstração: mesmas fórmulas da API Kotlin (branch plataforma-fase-0),
// rodando no navegador sobre os dados fictícios. Funções puras, sem estado próprio.

import type {
  Analise, Cenario, Fornecedor, NotaDetalhada, Oferta, Oportunidade, PainelOportunidades, Parametros,
  ParametrosTributarios, Precificacao, Produto, ResultadoReformaProduto, ResultadoSimulacao, ResumoNota,
  SituacaoPreco, VisaoTributaria,
} from '../tipos-api';
import type { FornecedorDemo, ItemDemo, LojaDemo, NotaDemo, NotaVendaDemo, ProdutoDemo } from './dados';

export type EstadoDemo = {
  loja: LojaDemo;
  fornecedores: FornecedorDemo[];
  produtos: ProdutoDemo[];
  notas: NotaDemo[];
  notasVenda?: NotaVendaDemo[];
  /** Preço de venda por produto (sobrescreve o inicial). */
  precos: Record<string, number | null>;
  /** Margem desejada própria por produto; ausente usa a padrão da loja. */
  margens: Record<string, number | null>;
  parametros: Parametros;
  tributarios: ParametrosTributarios;
};

const arred = (valor: number, casas = 2) => {
  const fator = 10 ** casas;
  return Math.round((valor + Number.EPSILON) * fator) / fator;
};
const pct = (valor: number, percentual: number) => (valor * percentual) / 100;

// ---------- Custos das notas ----------

export function custoItem(item: ItemDemo) {
  const valorProduto = arred(item.quantidade * item.valorUnitario);
  const total = arred(valorProduto + (item.frete ?? 0) + (item.seguro ?? 0) + (item.outras ?? 0) + (item.ipi ?? 0) + (item.icmsSt ?? 0) - (item.desconto ?? 0));
  return { valorProduto, custoTotal: total, custoUnitario: arred(total / item.quantidade, 6) };
}

/** Crédito do item no sistema atual: ICMS destacado (se credita) + base × alíquota de PIS/COFINS. */
export function creditoItem(item: ItemDemo, tributarios: ParametrosTributarios) {
  const { valorProduto } = custoItem(item);
  const base = valorProduto + (item.frete ?? 0) + (item.seguro ?? 0) + (item.outras ?? 0) - (item.desconto ?? 0);
  return (tributarios.creditaIcms ? item.icms ?? 0 : 0) + arred(pct(base, tributarios.aliquotaCreditoPisCofins));
}

function custoLiquidoUnitario(item: ItemDemo, tributarios: ParametrosTributarios) {
  return arred((custoItem(item).custoTotal - creditoItem(item, tributarios)) / item.quantidade, 6);
}

type Compra = { item: ItemDemo; nota: NotaDemo; fornecedor: FornecedorDemo };

function compras(estado: EstadoDemo): Compra[] {
  return estado.notas
    .flatMap((nota) => nota.itens.map((item) => ({ item, nota, fornecedor: estado.fornecedores.find((f) => f.id === nota.fornecedorId)! })))
    .sort((a, b) => b.nota.emitidaEm.localeCompare(a.nota.emitidaEm));
}

function chaveFicticia(nota: NotaDemo, documento: string) {
  const aamm = nota.emitidaEm.slice(2, 4) + nota.emitidaEm.slice(5, 7);
  return `32${aamm}${documento}55${String(nota.serie).padStart(3, '0')}${String(nota.numero).padStart(9, '0')}1${String(nota.numero).padStart(8, '0')}0`;
}

const nomeFornecedor = (f: FornecedorDemo) => f.nomeFantasia || f.razaoSocial;

// ---------- Produtos, notas e fornecedores ----------

export function listarProdutos(estado: EstadoDemo): Produto[] {
  const todas = compras(estado);
  return estado.produtos
    .map((produto) => {
      const doProduto = todas.filter((compra) => compra.item.produtoId === produto.id);
      const ultima = doProduto[0];
      return {
        id: produto.id,
        gtin: produto.gtin,
        codigoFornecedor: ultima?.item.codigoFornecedor ?? null,
        descricao: produto.descricao,
        ncm: produto.ncm,
        unidade: produto.unidade,
        precoVenda: produto.id in estado.precos ? estado.precos[produto.id] : produto.precoVenda,
        ultimoCustoUnitario: ultima ? custoItem(ultima.item).custoUnitario : null,
        ultimaCompraEm: ultima?.nota.emitidaEm ?? null,
        ultimoFornecedor: ultima ? nomeFornecedor(ultima.fornecedor) : null,
        compras: doProduto.length,
        margemDesejada: estado.margens[produto.id] ?? null,
        ultimoCustoLiquidoUnitario: ultima ? custoLiquidoUnitario(ultima.item, estado.tributarios) : null,
      };
    })
    .sort((a, b) => a.descricao.localeCompare(b.descricao, 'pt-BR'));
}

function resumoNota(estado: EstadoDemo, nota: NotaDemo): ResumoNota {
  const fornecedor = estado.fornecedores.find((f) => f.id === nota.fornecedorId)!;
  const valorTotal = arred(nota.itens.reduce((total, item) => total + custoItem(item).custoTotal, 0));
  return {
    id: nota.id,
    chave: chaveFicticia(nota, fornecedor.documento),
    numero: nota.numero,
    serie: nota.serie,
    emitidaEm: nota.emitidaEm,
    fornecedorId: fornecedor.id,
    fornecedor: nomeFornecedor(fornecedor),
    valorTotal,
    itens: nota.itens.length,
    importadaEm: nota.emitidaEm,
  };
}

export function listarNotas(estado: EstadoDemo): ResumoNota[] {
  return estado.notas.map((nota) => resumoNota(estado, nota)).sort((a, b) => b.emitidaEm.localeCompare(a.emitidaEm));
}

export function detalharNota(estado: EstadoDemo, id: string): NotaDetalhada | null {
  const nota = estado.notas.find((n) => n.id === id);
  if (!nota) return null;
  const fornecedor = estado.fornecedores.find((f) => f.id === nota.fornecedorId)!;
  const soma = (campo: keyof ItemDemo) => arred(nota.itens.reduce((total, item) => total + Number(item[campo] ?? 0), 0));
  const itens = nota.itens.map((item, indice) => {
    const { valorProduto, custoTotal, custoUnitario } = custoItem(item);
    const produto = estado.produtos.find((p) => p.id === item.produtoId)!;
    return {
      numero: indice + 1,
      produtoId: produto.id,
      codigoFornecedor: item.codigoFornecedor,
      gtin: produto.gtin,
      descricao: produto.descricao,
      unidade: produto.unidade,
      quantidade: item.quantidade,
      valorUnitario: item.valorUnitario,
      valorProduto,
      valorFrete: item.frete ?? 0,
      valorSeguro: item.seguro ?? 0,
      valorDesconto: item.desconto ?? 0,
      valorOutros: item.outras ?? 0,
      valorIpi: item.ipi ?? 0,
      valorIcmsSt: item.icmsSt ?? 0,
      custoTotal,
      custoUnitario,
    };
  });
  return {
    nota: resumoNota(estado, nota),
    fornecedorDocumento: fornecedor.documento,
    valorProdutos: arred(itens.reduce((total, item) => total + item.valorProduto, 0)),
    valorFrete: soma('frete'),
    valorSeguro: soma('seguro'),
    valorDesconto: soma('desconto'),
    valorOutros: soma('outras'),
    valorIpi: soma('ipi'),
    valorIcmsSt: soma('icmsSt'),
    itensDetalhados: itens,
  };
}

export function listarFornecedores(estado: EstadoDemo): Fornecedor[] {
  const notas = listarNotas(estado);
  return estado.fornecedores
    .map((f) => {
      const deles = notas.filter((nota) => nota.fornecedorId === f.id);
      return {
        id: f.id,
        documento: f.documento,
        razaoSocial: f.razaoSocial,
        nomeFantasia: f.nomeFantasia,
        municipio: f.municipio,
        uf: f.uf,
        notas: deles.length,
        totalComprado: arred(deles.reduce((total, nota) => total + nota.valorTotal, 0)),
        ultimaCompraEm: deles[0]?.emitidaEm ?? null,
      };
    })
    .sort((a, b) => b.totalComprado - a.totalComprado);
}

// ---------- Precificação ----------

export const percentualVariavel = (p: Parametros) => p.impostosVenda + p.taxasPagamento + p.comissoes + p.outrasVariaveis;
export const percentualFixo = (p: Parametros) => (p.faturamentoMensal && p.faturamentoMensal > 0 ? arred((p.despesasFixasMensais * 100) / p.faturamentoMensal, 4) : 0);

/** custo ÷ (1 − (variáveis + fixas + margem) ÷ 100). Null quando os percentuais somam 100% ou mais. */
export function precoSugerido(custo: number, p: Parametros, margem = p.margemDesejada): number | null {
  const divisor = 1 - (percentualVariavel(p) + percentualFixo(p) + margem) / 100;
  return divisor > 0 ? arred(custo / divisor) : null;
}

export function analisar(custo: number, preco: number, p: Parametros): Analise {
  const variaveis = pct(preco, percentualVariavel(p));
  const fixas = pct(preco, percentualFixo(p));
  const contribuicao = preco - variaveis - custo;
  const lucro = contribuicao - fixas;
  return {
    preco: arred(preco),
    despesasVariaveis: arred(variaveis),
    contribuicao: arred(contribuicao, 4),
    margemContribuicao: preco ? arred((contribuicao * 100) / preco) : 0,
    lucro: arred(lucro, 4),
    margemLiquida: preco ? arred((lucro * 100) / preco) : 0,
  };
}

export function avisosParametros(p: Parametros): string[] {
  const total = percentualVariavel(p) + percentualFixo(p) + p.margemDesejada;
  const avisos: string[] = [];
  if (p.despesasFixasMensais > 0 && !p.faturamentoMensal) avisos.push('Informe o faturamento mensal para ratear as despesas fixas no preço.');
  if (total >= 100) avisos.push(`Despesas e margem somam ${arred(total).toLocaleString('pt-BR')}% do preço: nenhum preço cobre isso. Revise os parâmetros.`);
  if (percentualVariavel(p) === 0 && p.despesasFixasMensais === 0) avisos.push('Preencha impostos, taxas e despesas da loja: sem eles o preço sugerido cobre só o custo e a margem.');
  return avisos;
}

export function precificacao(estado: EstadoDemo): Precificacao {
  const p = estado.parametros;
  const produtos = listarProdutos(estado).map((produto) => {
    const margem = produto.margemDesejada ?? p.margemDesejada;
    const custo = produto.ultimoCustoLiquidoUnitario ?? produto.ultimoCustoUnitario;
    const preco = produto.precoVenda && produto.precoVenda > 0 ? produto.precoVenda : null;
    const sugerido = custo != null ? precoSugerido(custo, p, margem) : null;
    const analise = custo != null && preco != null ? analisar(custo, preco, p) : null;
    let situacao: SituacaoPreco;
    if (custo == null) situacao = 'SEM_CUSTO';
    else if (sugerido == null) situacao = 'INVIAVEL';
    else if (!analise) situacao = 'SEM_PRECO';
    else if (analise.margemLiquida < 0) situacao = 'PREJUIZO';
    else if (analise.margemLiquida < margem) situacao = 'ABAIXO_DA_META';
    else situacao = 'NA_META';
    return {
      id: produto.id,
      descricao: produto.descricao,
      gtin: produto.gtin,
      codigoFornecedor: produto.codigoFornecedor,
      custoUnitario: custo,
      custoBrutoUnitario: produto.ultimoCustoUnitario,
      precoVenda: produto.precoVenda,
      margemDesejada: margem,
      margemPropria: produto.margemDesejada != null,
      precoSugerido: sugerido,
      margemLiquida: analise?.margemLiquida ?? null,
      contribuicao: analise?.contribuicao ?? null,
      situacao,
    };
  });
  return {
    parametros: p,
    percentuais: {
      variaveis: percentualVariavel(p),
      fixas: percentualFixo(p),
      margemPadrao: p.margemDesejada,
      total: arred(percentualVariavel(p) + percentualFixo(p) + p.margemDesejada, 4),
      avisos: avisosParametros(p),
    },
    produtos,
  };
}

export function simular(estado: EstadoDemo, produtoId: string, precoAtual: number | null, novo: { precoNovo?: number; desconto?: number }): ResultadoSimulacao {
  const produto = listarProdutos(estado).find((p) => p.id === produtoId);
  if (!produto) throw new Error('Produto não encontrado.');
  const custo = produto.ultimoCustoLiquidoUnitario ?? produto.ultimoCustoUnitario;
  if (custo == null) throw new Error('Este produto ainda não tem custo de compra registrado.');
  const atual = precoAtual ?? produto.precoVenda;
  if (!atual || atual <= 0) throw new Error('Informe o preço de venda atual do produto para simular.');
  const precoNovo = novo.precoNovo ?? (novo.desconto != null ? arred(atual * (1 - novo.desconto / 100)) : null);
  if (precoNovo == null) throw new Error('Informe o novo preço ou o percentual de desconto.');
  if (precoNovo <= 0) throw new Error('O novo preço precisa ser maior que zero.');
  const a = analisar(custo, atual, estado.parametros);
  const n = analisar(custo, precoNovo, estado.parametros);
  return {
    produtoId: produto.id,
    descricao: produto.descricao,
    custoUnitario: custo,
    simulacao: { atual: a, nova: n, volumeCompensatorio: a.contribuicao > 0 && n.contribuicao > 0 ? arred(a.contribuicao / n.contribuicao, 4) : null },
  };
}

// ---------- Tributário ----------

export function tributario(estado: EstadoDemo): VisaoTributaria {
  const porProduto = new Map<string, Oferta[]>();
  for (const { item, nota, fornecedor } of compras(estado)) {
    const ofertas = porProduto.get(item.produtoId) ?? [];
    if (ofertas.some((oferta) => oferta.fornecedorId === fornecedor.id)) continue; // já tem a compra mais recente deste fornecedor
    ofertas.push({
      fornecedorId: fornecedor.id,
      fornecedor: nomeFornecedor(fornecedor),
      ultimaCompraEm: nota.emitidaEm,
      unidade: estado.produtos.find((p) => p.id === item.produtoId)!.unidade,
      quantidade: item.quantidade,
      custoUnitario: custoItem(item).custoUnitario,
      custoLiquidoUnitario: custoLiquidoUnitario(item, estado.tributarios),
    });
    porProduto.set(item.produtoId, ofertas);
  }

  const comparacao = [...porProduto.entries()]
    .filter(([, ofertas]) => ofertas.length >= 2)
    .map(([produtoId, ofertas]) => {
      const produto = estado.produtos.find((p) => p.id === produtoId)!;
      const ordenadas = [...ofertas].sort((a, b) => a.custoLiquidoUnitario - b.custoLiquidoUnitario);
      const atual = [...ofertas].sort((a, b) => b.ultimaCompraEm.localeCompare(a.ultimaCompraEm))[0];
      const economia = atual.custoLiquidoUnitario - ordenadas[0].custoLiquidoUnitario;
      return {
        produtoId,
        descricao: produto.descricao,
        gtin: produto.gtin,
        ofertas: ordenadas,
        fornecedorAtualId: atual.fornecedorId,
        unidadesDiferentes: false,
        economiaUnitaria: economia > 0 ? arred(economia) : null,
        economiaPercentual: economia > 0 ? arred((economia * 100) / atual.custoLiquidoUnitario, 1) : null,
      };
    })
    .sort((a, b) => (b.economiaUnitaria ?? 0) - (a.economiaUnitaria ?? 0));

  return { regime: estado.loja.regime, parametros: estado.tributarios, comparacao };
}

function cenario(chave: string, nome: string, descricao: string, preco: number, tributos: number, creditos: number, outras: number, custoBruto: number): Cenario {
  const custoEfetivo = custoBruto - creditos;
  const contribuicao = preco - tributos - outras - custoEfetivo;
  return {
    chave, nome, descricao,
    preco: arred(preco),
    tributosSobreVenda: arred(tributos),
    creditos: arred(creditos),
    tributoLiquido: arred(tributos - creditos),
    outrasDespesasVariaveis: arred(outras),
    custoEfetivo: arred(custoEfetivo),
    contribuicao: arred(contribuicao),
    margemContribuicao: preco ? arred((contribuicao * 100) / preco) : 0,
  };
}

export function reforma(estado: EstadoDemo, produtoId: string, preco: number | null): ResultadoReformaProduto {
  const produto = listarProdutos(estado).find((p) => p.id === produtoId);
  if (!produto) throw new Error('Produto não encontrado.');
  const custoBruto = produto.ultimoCustoUnitario;
  if (custoBruto == null) throw new Error('Este produto ainda não tem custo de compra registrado.');
  const valor = preco ?? produto.precoVenda;
  if (!valor || valor <= 0) throw new Error('Informe o preço de venda para simular.');

  const p = estado.parametros;
  const t = estado.tributarios;
  const simples = estado.loja.regime === 'SIMPLES_NACIONAL';
  const outras = pct(valor, p.taxasPagamento + p.comissoes + p.outrasVariaveis);
  const creditoHoje = Math.max(custoBruto - (produto.ultimoCustoLiquidoUnitario ?? custoBruto), 0);

  const hoje = cenario(
    'hoje',
    simples ? 'Hoje (Simples tradicional)' : 'Hoje',
    simples
      ? 'DAS sobre o preço, sem crédito das compras. Após a reforma, o Simples tradicional segue assim, mas quem compra da loja recebe pouco crédito.'
      : 'Impostos sobre a venda informados na Precificação e créditos de ICMS/PIS/COFINS das compras.',
    valor, pct(valor, p.impostosVenda), creditoHoje, outras, custoBruto,
  );

  const aliquota = (t.aliquotaCbs + t.aliquotaIbs) / 100;
  const debito = valor - valor / (1 + aliquota);
  const credito = ((custoBruto * aliquota) / (1 + aliquota)) * (t.comprasComCreditoIntegral / 100);
  const residual = simples ? pct(valor, t.aliquotaSimplesResidual) : 0;
  const novo = cenario(
    simples ? 'simples_por_fora' : 'ibs_cbs_plenos',
    simples ? 'Simples com IBS/CBS por fora' : 'IBS/CBS plenos (2033)',
    simples
      ? 'Opção do Simples em que IBS e CBS são apurados fora do DAS, com débito na venda e crédito nas compras; o restante do DAS continua.'
      : 'ICMS, PIS e COFINS substituídos por IBS e CBS, com débito na venda e crédito do que veio embutido nas compras.',
    valor, debito + residual, credito, outras, custoBruto,
  );

  const fmt = (valor: number) => valor.toLocaleString('pt-BR', { maximumFractionDigits: 4 });
  const hipoteses = [
    'Preço ao consumidor e custo bruto de compra iguais nos dois cenários.',
    `IBS ${fmt(t.aliquotaIbs)}% + CBS ${fmt(t.aliquotaCbs)}% sobre o preço sem o tributo (por fora); alíquotas de referência a confirmar.`,
    `${fmt(t.comprasComCreditoIntegral)}% das compras geram crédito integral de IBS/CBS (fornecedores fora do Simples tradicional).`,
    ...(simples ? [`Parte do DAS que continua no Simples com IBS/CBS por fora: ${fmt(t.aliquotaSimplesResidual)}% do preço.`] : []),
    'Não inclui IRPJ/CSLL, Imposto Seletivo nem regimes específicos. Valide com o contador antes de decidir.',
  ];
  return { produtoId: produto.id, descricao: produto.descricao, custoBruto, resultado: { cenarios: [hoje, novo], hipoteses } };
}

// ---------- Oportunidades ----------

export function oportunidades(estado: EstadoDemo): PainelOportunidades {
  const { produtos } = precificacao(estado);
  const quantidades = new Map(listarProdutos(estado).map((p) => [p.id, compras(estado).find((c) => c.item.produtoId === p.id)?.item.quantidade ?? null]));

  const dePreco: Oportunidade[] = produtos.flatMap((produto) => {
    if (produto.situacao !== 'PREJUIZO' && produto.situacao !== 'ABAIXO_DA_META') return [];
    if (produto.precoVenda == null || produto.margemLiquida == null) return [];
    const faltante = arred(pct(produto.precoVenda, produto.margemDesejada - produto.margemLiquida));
    if (faltante <= 0) return [];
    const quantidade = quantidades.get(produto.id) ?? null;
    return [{
      tipo: produto.situacao === 'PREJUIZO' ? 'PREJUIZO' : 'MARGEM_ABAIXO_DA_META',
      produtoId: produto.id,
      descricao: produto.descricao,
      impactoUnitario: faltante,
      quantidadeReferencia: quantidade,
      impactoLote: quantidade != null ? arred(faltante * quantidade) : null,
      precoVenda: produto.precoVenda,
      precoSugerido: produto.precoSugerido,
      margemLiquida: produto.margemLiquida,
      margemDesejada: produto.margemDesejada,
      lucroUnitario: arred(pct(produto.precoVenda, produto.margemLiquida)),
      fornecedorAtual: null, custoAtual: null, fornecedorMelhor: null, custoMelhor: null,
    }];
  });

  const deFornecedor: Oportunidade[] = tributario(estado).comparacao.flatMap((item) => {
    if (!item.economiaUnitaria) return [];
    const atual = item.ofertas.find((oferta) => oferta.fornecedorId === item.fornecedorAtualId)!;
    const melhor = item.ofertas[0];
    return [{
      tipo: 'FORNECEDOR_MAIS_BARATO',
      produtoId: item.produtoId,
      descricao: item.descricao,
      impactoUnitario: item.economiaUnitaria,
      quantidadeReferencia: atual.quantidade,
      impactoLote: arred(item.economiaUnitaria * atual.quantidade),
      precoVenda: null, precoSugerido: null, margemLiquida: null, margemDesejada: null, lucroUnitario: null,
      fornecedorAtual: atual.fornecedor,
      custoAtual: arred(atual.custoLiquidoUnitario),
      fornecedorMelhor: melhor.fornecedor,
      custoMelhor: arred(melhor.custoLiquidoUnitario),
    }];
  });

  const todas = [...dePreco, ...deFornecedor].sort((a, b) => (b.impactoLote ?? 0) - (a.impactoLote ?? 0) || b.impactoUnitario - a.impactoUnitario);
  return {
    oportunidades: todas,
    potencialLote: arred(todas.reduce((total, o) => total + (o.impactoLote ?? 0), 0)),
    produtosSemPreco: produtos.filter((p) => p.situacao === 'SEM_PRECO').length,
    produtosSemCusto: produtos.filter((p) => p.situacao === 'SEM_CUSTO').length,
  };
}
