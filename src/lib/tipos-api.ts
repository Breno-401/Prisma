// Formatos devolvidos pela API Kotlin (backend/). Valores monetários chegam como número.

export type ResumoNota = {
  id: string;
  chave: string;
  numero: number;
  serie: number;
  emitidaEm: string;
  fornecedorId: string;
  fornecedor: string;
  valorTotal: number;
  itens: number;
  importadaEm: string;
};

export type ItemDetalhado = {
  numero: number;
  produtoId: string;
  codigoFornecedor: string;
  gtin: string | null;
  descricao: string;
  unidade: string;
  quantidade: number;
  valorUnitario: number;
  valorProduto: number;
  valorFrete: number;
  valorSeguro: number;
  valorDesconto: number;
  valorOutros: number;
  valorIpi: number;
  valorIcmsSt: number;
  custoTotal: number;
  custoUnitario: number;
};

export type NotaDetalhada = {
  nota: ResumoNota;
  fornecedorDocumento: string;
  valorProdutos: number;
  valorFrete: number;
  valorSeguro: number;
  valorDesconto: number;
  valorOutros: number;
  valorIpi: number;
  valorIcmsSt: number;
  itensDetalhados: ItemDetalhado[];
};

export type SituacaoImportacao = 'IMPORTADA' | 'DUPLICADA' | 'ERRO';

export type ResultadoImportacao = {
  importadas: number;
  duplicadas: number;
  comErro: number;
  arquivos: {
    arquivo: string;
    situacao: SituacaoImportacao;
    mensagem: string | null;
    notaId: string | null;
    numero: number | null;
    fornecedor: string | null;
    itens: number | null;
    valorTotal: number | null;
  }[];
};

export type Produto = {
  id: string;
  gtin: string | null;
  codigoFornecedor: string | null;
  descricao: string;
  ncm: string | null;
  unidade: string | null;
  precoVenda: number | null;
  ultimoCustoUnitario: number | null;
  ultimaCompraEm: string | null;
  ultimoFornecedor: string | null;
  compras: number;
  margemDesejada: number | null;
  ultimoCustoLiquidoUnitario: number | null;
};

export type Fornecedor = {
  id: string;
  documento: string;
  razaoSocial: string;
  nomeFantasia: string | null;
  municipio: string | null;
  uf: string | null;
  notas: number;
  totalComprado: number;
  ultimaCompraEm: string | null;
};

export type SituacaoPreco = 'SEM_CUSTO' | 'SEM_PRECO' | 'INVIAVEL' | 'PREJUIZO' | 'ABAIXO_DA_META' | 'NA_META';

export type Parametros = {
  impostosVenda: number;
  taxasPagamento: number;
  comissoes: number;
  outrasVariaveis: number;
  despesasFixasMensais: number;
  faturamentoMensal: number | null;
  margemDesejada: number;
};

export type Precificacao = {
  parametros: Parametros;
  percentuais: { variaveis: number; fixas: number; margemPadrao: number; total: number; avisos: string[] };
  produtos: {
    id: string;
    descricao: string;
    gtin: string | null;
    codigoFornecedor: string | null;
    custoUnitario: number | null;
    custoBrutoUnitario: number | null;
    precoVenda: number | null;
    margemDesejada: number;
    margemPropria: boolean;
    precoSugerido: number | null;
    margemLiquida: number | null;
    contribuicao: number | null;
    situacao: SituacaoPreco;
  }[];
};

export type Analise = {
  preco: number;
  despesasVariaveis: number;
  contribuicao: number;
  margemContribuicao: number;
  lucro: number;
  margemLiquida: number;
};

export type ResultadoSimulacao = {
  produtoId: string;
  descricao: string;
  custoUnitario: number;
  simulacao: { atual: Analise; nova: Analise; volumeCompensatorio: number | null };
};

export type ParametrosTributarios = {
  creditaIcms: boolean;
  aliquotaCreditoPisCofins: number;
  aliquotaCbs: number;
  aliquotaIbs: number;
  comprasComCreditoIntegral: number;
  aliquotaSimplesResidual: number;
  personalizados: boolean;
};

export type Oferta = {
  fornecedorId: string;
  fornecedor: string;
  ultimaCompraEm: string;
  unidade: string;
  custoUnitario: number;
  custoLiquidoUnitario: number;
  quantidade: number;
};

export type VisaoTributaria = {
  regime: 'SIMPLES_NACIONAL' | 'LUCRO_PRESUMIDO' | 'LUCRO_REAL';
  parametros: ParametrosTributarios;
  comparacao: {
    produtoId: string;
    descricao: string;
    gtin: string | null;
    ofertas: Oferta[];
    fornecedorAtualId: string;
    unidadesDiferentes: boolean;
    economiaUnitaria: number | null;
    economiaPercentual: number | null;
  }[];
};

export type Cenario = {
  chave: string;
  nome: string;
  descricao: string;
  preco: number;
  tributosSobreVenda: number;
  creditos: number;
  tributoLiquido: number;
  outrasDespesasVariaveis: number;
  custoEfetivo: number;
  contribuicao: number;
  margemContribuicao: number;
};

export type ResultadoReformaProduto = {
  produtoId: string;
  descricao: string;
  custoBruto: number;
  resultado: { cenarios: Cenario[]; hipoteses: string[] };
};

export type TipoOportunidade = 'PREJUIZO' | 'MARGEM_ABAIXO_DA_META' | 'FORNECEDOR_MAIS_BARATO';

export type Oportunidade = {
  tipo: TipoOportunidade;
  produtoId: string;
  descricao: string;
  impactoUnitario: number;
  quantidadeReferencia: number | null;
  impactoLote: number | null;
  precoVenda: number | null;
  precoSugerido: number | null;
  margemLiquida: number | null;
  margemDesejada: number | null;
  lucroUnitario: number | null;
  fornecedorAtual: string | null;
  custoAtual: number | null;
  fornecedorMelhor: string | null;
  custoMelhor: number | null;
};

export type PainelOportunidades = {
  oportunidades: Oportunidade[];
  potencialLote: number;
  produtosSemPreco: number;
  produtosSemCusto: number;
};
