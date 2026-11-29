// Dados FICTÍCIOS da demonstração da plataforma. Loja, fornecedores, produtos, CNPJs,
// códigos de barras e notas são inventados; os dígitos verificadores só evitam formatos quebrados.

import type { Parametros, ParametrosTributarios } from '../tipos-api';

export type RegimeDemo = 'SIMPLES_NACIONAL' | 'LUCRO_PRESUMIDO' | 'LUCRO_REAL';

export type LojaDemo = { nome: string; cnpj: string; regime: RegimeDemo; municipio: string; uf: string };

export type FornecedorDemo = { id: string; documento: string; razaoSocial: string; nomeFantasia: string; municipio: string; uf: string };

export type ProdutoDemo = { id: string; gtin: string; descricao: string; ncm: string; unidade: string; precoVenda: number | null };

export type ItemDemo = {
  produtoId: string;
  codigoFornecedor: string;
  quantidade: number;
  valorUnitario: number;
  frete?: number;
  seguro?: number;
  desconto?: number;
  outras?: number;
  ipi?: number;
  icmsSt?: number;
  /** ICMS próprio destacado: só gera crédito em regimes que creditam. */
  icms?: number;
};

export type NotaDemo = { id: string; fornecedorId: string; numero: number; serie: number; emitidaEm: string; itens: ItemDemo[] };

export const LOJA: LojaDemo = {
  nome: 'Loja Demonstração',
  cnpj: '70451926000189',
  regime: 'SIMPLES_NACIONAL',
  municipio: 'Vitória',
  uf: 'ES',
};

export const FORNECEDORES: FornecedorDemo[] = [
  { id: 'f-horizonte', documento: '48201735000100', razaoSocial: 'Distribuidora Horizonte Ltda', nomeFantasia: 'Distribuidora Horizonte', municipio: 'Serra', uf: 'ES' },
  { id: 'f-central', documento: '57392148000136', razaoSocial: 'Atacado Central Comércio Ltda', nomeFantasia: 'Atacado Central', municipio: 'Vila Velha', uf: 'ES' },
  { id: 'f-litoral', documento: '61528493000121', razaoSocial: 'Comercial Litoral ME', nomeFantasia: 'Comercial Litoral', municipio: 'Cariacica', uf: 'ES' },
];

export const PRODUTOS: ProdutoDemo[] = [
  { id: 'p-fone', gtin: '7890000000017', descricao: 'Fone de ouvido Bluetooth', ncm: '85183000', unidade: 'UN', precoVenda: 79.9 },
  { id: 'p-garrafa', gtin: '7890000000024', descricao: 'Garrafa térmica 500 ml', ncm: '96170010', unidade: 'UN', precoVenda: 59.9 },
  { id: 'p-mochila', gtin: '7890000000031', descricao: 'Mochila escolar 20 L', ncm: '42029200', unidade: 'UN', precoVenda: 99.9 },
  { id: 'p-cabo', gtin: '7890000000048', descricao: 'Cabo USB-C 1 m', ncm: '85444200', unidade: 'UN', precoVenda: 24.9 },
  { id: 'p-lampada', gtin: '7890000000055', descricao: 'Lâmpada LED 9 W', ncm: '85395200', unidade: 'UN', precoVenda: 9.9 },
  { id: 'p-caderno', gtin: '7890000000062', descricao: 'Caderno universitário 10 matérias', ncm: '48202000', unidade: 'UN', precoVenda: null },
  { id: 'p-protetor', gtin: '7890000000079', descricao: 'Protetor solar FPS 50 120 ml', ncm: '33049910', unidade: 'UN', precoVenda: 49.9 },
  { id: 'p-panos', gtin: '7890000000086', descricao: 'Kit 3 panos de prato', ncm: '63026000', unidade: 'KIT', precoVenda: 14.9 },
];

export const NOTAS: NotaDemo[] = [
  {
    id: 'n-10231', fornecedorId: 'f-horizonte', numero: 10231, serie: 1, emitidaEm: '2026-10-08T09:30:00-03:00',
    itens: [
      { produtoId: 'p-fone', codigoFornecedor: 'HZ-FN01', quantidade: 20, valorUnitario: 45, frete: 18, icms: 153 },
      { produtoId: 'p-cabo', codigoFornecedor: 'HZ-CB10', quantidade: 50, valorUnitario: 9.8, icms: 83.3 },
      { produtoId: 'p-lampada', codigoFornecedor: 'HZ-LD09', quantidade: 40, valorUnitario: 6.2, icms: 42.16 },
    ],
  },
  {
    id: 'n-5520', fornecedorId: 'f-central', numero: 5520, serie: 1, emitidaEm: '2026-10-15T14:10:00-03:00',
    itens: [
      { produtoId: 'p-garrafa', codigoFornecedor: 'AC-2210', quantidade: 24, valorUnitario: 32.5, icms: 132.6 },
      { produtoId: 'p-mochila', codigoFornecedor: 'AC-3105', quantidade: 10, valorUnitario: 68, ipi: 34, icms: 115.6 },
      { produtoId: 'p-caderno', codigoFornecedor: 'AC-0710', quantidade: 30, valorUnitario: 14.9, icms: 75.99 },
    ],
  },
  {
    id: 'n-778', fornecedorId: 'f-litoral', numero: 778, serie: 1, emitidaEm: '2026-10-29T10:00:00-03:00',
    itens: [
      { produtoId: 'p-protetor', codigoFornecedor: 'CL-PS50', quantidade: 36, valorUnitario: 27.4, icmsSt: 52 },
      { produtoId: 'p-panos', codigoFornecedor: 'CL-PP03', quantidade: 40, valorUnitario: 11.5 },
      { produtoId: 'p-cabo', codigoFornecedor: 'CL-USBC', quantidade: 60, valorUnitario: 8.9 },
    ],
  },
  {
    id: 'n-5689', fornecedorId: 'f-central', numero: 5689, serie: 1, emitidaEm: '2026-11-05T11:45:00-03:00',
    itens: [
      { produtoId: 'p-fone', codigoFornecedor: 'AC-1802', quantidade: 15, valorUnitario: 41.2, icms: 105.06 },
      { produtoId: 'p-caderno', codigoFornecedor: 'AC-0710', quantidade: 30, valorUnitario: 15.4, icms: 78.54 },
    ],
  },
  {
    id: 'n-10410', fornecedorId: 'f-horizonte', numero: 10410, serie: 1, emitidaEm: '2026-11-18T08:20:00-03:00',
    itens: [
      { produtoId: 'p-fone', codigoFornecedor: 'HZ-FN01', quantidade: 20, valorUnitario: 47.5, frete: 20, desconto: 10, icms: 161.5 },
      { produtoId: 'p-cabo', codigoFornecedor: 'HZ-CB10', quantidade: 50, valorUnitario: 10.4, icms: 88.4 },
      { produtoId: 'p-lampada', codigoFornecedor: 'HZ-LD09', quantidade: 40, valorUnitario: 6.5, icms: 44.2 },
    ],
  },
  {
    id: 'n-812', fornecedorId: 'f-litoral', numero: 812, serie: 1, emitidaEm: '2026-11-24T16:05:00-03:00',
    itens: [
      { produtoId: 'p-garrafa', codigoFornecedor: 'CL-GT500', quantidade: 24, valorUnitario: 29.9 },
      { produtoId: 'p-protetor', codigoFornecedor: 'CL-PS50', quantidade: 36, valorUnitario: 28.1, icmsSt: 54 },
    ],
  },
];

/** Nota que a tela de importação "lê" quando a pessoa envia um arquivo na demonstração. */
export const NOTA_PARA_IMPORTAR: NotaDemo = {
  id: 'n-5731', fornecedorId: 'f-central', numero: 5731, serie: 1, emitidaEm: '2026-11-27T13:40:00-03:00',
  itens: [
    { produtoId: 'p-mochila', codigoFornecedor: 'AC-3105', quantidade: 10, valorUnitario: 64, ipi: 32, icms: 108.8 },
    { produtoId: 'p-panos', codigoFornecedor: 'AC-4403', quantidade: 40, valorUnitario: 10.9, icms: 74.12 },
  ],
};

export const PARAMETROS_INICIAIS: Parametros = {
  impostosVenda: 6,
  taxasPagamento: 3.5,
  comissoes: 0,
  outrasVariaveis: 1,
  despesasFixasMensais: 18000,
  faturamentoMensal: 120000,
  margemDesejada: 10,
};

export const TRIBUTARIOS_INICIAIS: ParametrosTributarios = {
  creditaIcms: false,
  aliquotaCreditoPisCofins: 0,
  aliquotaCbs: 8.8,
  aliquotaIbs: 17.7,
  comprasComCreditoIntegral: 70,
  aliquotaSimplesResidual: 3,
  personalizados: false,
};
