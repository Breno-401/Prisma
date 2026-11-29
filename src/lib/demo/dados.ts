// Dados FICTÍCIOS da demonstração da plataforma. Loja, fornecedores, produtos, CNPJs,
// códigos de barras e notas são inventados; os dígitos verificadores só evitam formatos quebrados.

import type { Parametros, ParametrosTributarios } from '../tipos-api';

export type RegimeDemo = 'SIMPLES_NACIONAL' | 'LUCRO_PRESUMIDO' | 'LUCRO_REAL';

export type LojaDemo = { nome: string; cnpj: string; regime: RegimeDemo; municipio: string; uf: string };

export type FornecedorDemo = {
  id: string; documento: string; razaoSocial: string; nomeFantasia: string; municipio: string; uf: string;
  /** CRT do emitente na NF-e: 1 = Simples Nacional; 3 = regime normal. */
  crt?: 1 | 3;
};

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

export type NotaDemo = {
  id: string; fornecedorId: string; numero: number; serie: number; emitidaEm: string; itens: ItemDemo[];
  /** Percentual de crédito de CBS nos dados fiscais mockados da nota; não é derivado do CRT. */
  aliquotaCreditoCbsSimples?: number | null;
};

export type NotaVendaDemo = { id: string; emitidaEm: string; valorTotal: number; destinatarioTipo: 'CNPJ' | 'CPF' | null };

/** Notas de saída fictícias: o tipo do destinatário vem dos dados mockados da venda. */
export const NOTAS_VENDA: NotaVendaDemo[] = [
  { id: 'v-101', emitidaEm: '2026-11-02', valorTotal: 1_000, destinatarioTipo: 'CNPJ' },
  { id: 'v-102', emitidaEm: '2026-11-12', valorTotal: 3_000, destinatarioTipo: 'CPF' },
  { id: 'v-103', emitidaEm: '2026-11-16', valorTotal: 2_000, destinatarioTipo: 'CNPJ' },
  { id: 'v-104', emitidaEm: '2026-11-23', valorTotal: 6_000, destinatarioTipo: 'CPF' },
];

export const LOJA: LojaDemo = {
  nome: 'Loja Demonstração',
  cnpj: '70451926000189',
  regime: 'SIMPLES_NACIONAL',
  municipio: 'Vitória',
  uf: 'ES',
};

export const FORNECEDORES: FornecedorDemo[] = [
  { id: 'f-horizonte', documento: '48201735000100', razaoSocial: 'Distribuidora Horizonte Ltda', nomeFantasia: 'Distribuidora Horizonte', municipio: 'Serra', uf: 'ES', crt: 3 },
  { id: 'f-central', documento: '57392148000136', razaoSocial: 'Atacado Central Comércio Ltda', nomeFantasia: 'Atacado Central', municipio: 'Vila Velha', uf: 'ES', crt: 3 },
  { id: 'f-litoral', documento: '61528493000121', razaoSocial: 'Comercial Litoral ME', nomeFantasia: 'Comercial Litoral', municipio: 'Cariacica', uf: 'ES', crt: 1 },
  { id: 'f-capixaba', documento: '39184620000157', razaoSocial: 'Distribuidora Capixaba de Higiene e Alimentos Ltda', nomeFantasia: 'Distribuidora Capixaba', municipio: 'Vitória', uf: 'ES', crt: 3 },
  { id: 'f-norte', documento: '52706318000194', razaoSocial: 'Utilidades Norte ME', nomeFantasia: 'Utilidades Norte', municipio: 'Serra', uf: 'ES', crt: 1 },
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
  { id: 'p-sabonete', gtin: '7890000000093', descricao: 'Sabonete em barra 90 g', ncm: '34011190', unidade: 'UN', precoVenda: 3.49 },
  { id: 'p-creme', gtin: '7890000000109', descricao: 'Creme dental 90 g', ncm: '33061000', unidade: 'UN', precoVenda: 7.49 },
  { id: 'p-cafe', gtin: '7890000000116', descricao: 'Café torrado e moído 500 g', ncm: '09012100', unidade: 'UN', precoVenda: 26.9 },
  { id: 'p-pilha', gtin: '7890000000123', descricao: 'Pilha alcalina AA, cartela com 4', ncm: '85061019', unidade: 'CT', precoVenda: 17.9 },
  { id: 'p-fita', gtin: '7890000000130', descricao: 'Fita adesiva 45 mm × 45 m', ncm: '39191010', unidade: 'UN', precoVenda: 7.9 },
  { id: 'p-guarda', gtin: '7890000000147', descricao: 'Guarda-chuva automático', ncm: '66019100', unidade: 'UN', precoVenda: 39.9 },
  { id: 'p-copos', gtin: '7890000000154', descricao: 'Copo descartável 200 ml, pacote com 100', ncm: '39241000', unidade: 'PCT', precoVenda: 9.9 },
];

// ---------- Montagem compacta das notas de reposição ----------
// ICMS próprio destacado só nas notas de fornecedores do regime normal (17%, alíquota interna do ES).

const FORNECEDOR_NORMAL = new Set(['f-horizonte', 'f-central', 'f-capixaba']);
const centavos = (v: number) => Math.round(v * 100) / 100;
type LinhaNota = [produtoId: string, codigo: string, quantidade: number, valorUnitario: number];

function notaReposicao(id: string, fornecedorId: string, numero: number, emitidaEm: string, linhas: LinhaNota[], frete = 0): NotaDemo {
  const normal = FORNECEDOR_NORMAL.has(fornecedorId);
  return {
    id, fornecedorId, numero, serie: 1, emitidaEm,
    ...(!normal ? { aliquotaCreditoCbsSimples: fornecedorId === 'f-litoral' ? 1.2 : 1.05 } : {}),
    itens: linhas.map(([produtoId, codigoFornecedor, quantidade, valorUnitario], i) => ({
      produtoId, codigoFornecedor, quantidade, valorUnitario: centavos(valorUnitario),
      ...(i === 0 && frete ? { frete } : {}),
      ...(normal ? { icms: centavos(quantidade * centavos(valorUnitario) * 0.17) } : {}),
    })),
  };
}

/** Reposição de junho a setembro de 2026: produtos de sempre, antes das compras mais recentes. */
const HISTORICO: NotaDemo[] = ['2026-06', '2026-07', '2026-08', '2026-09'].flatMap((m, n) => {
  return [
    notaReposicao(`n-${9620 + n * 120}`, 'f-horizonte', 9620 + n * 120, `${m}-03T09:10:00-03:00`, [
      ['p-fone', 'HZ-FN01', 180, 44 + n * 0.5], ['p-cabo', 'HZ-CB10', 360, 9.4 + n * 0.1], ['p-lampada', 'HZ-LD09', 520, 5.9 + n * 0.05],
    ], 120),
    notaReposicao(`n-${5120 + n * 90}`, 'f-central', 5120 + n * 90, `${m}-09T14:20:00-03:00`, [
      ['p-garrafa', 'AC-2210', 140, 31.9 + n * 0.2], ['p-caderno', 'AC-0710', 180, 14.2 + n * 0.1], ['p-fone', 'AC-1802', 90, 40.5 + n * 0.2],
    ], 95),
    notaReposicao(`n-${640 + n * 30}`, 'f-litoral', 640 + n * 30, `${m}-16T10:30:00-03:00`, [
      ['p-protetor', 'CL-PS50', 140, 26.8 + n * 0.2], ['p-cabo', 'CL-USBC', 180, 8.7 + n * 0.05], ['p-garrafa', 'CL-GT500', 90, 29.4 + n * 0.1],
    ]),
    ...abastecimentoMensal(m, n, 1),
  ];
});

/** Higiene, mercearia e utilidades: fornecedores e produtos que entram nas notas de todos os meses. */
function abastecimentoMensal(mes: string, n: number, vezes: 1 | 2): NotaDemo[] {
  const fator = vezes === 2 ? 0.9 : 1;
  const q = (base: number) => Math.round(base * fator / 10) * 10;
  return Array.from({ length: vezes }, (_, v) => {
    const dia = v === 0 ? '12' : '26';
    const seq = n * 2 + v;
    return [
      notaReposicao(`n-${31400 + seq}`, 'f-capixaba', 31400 + seq, `${mes}-${dia}T08:40:00-03:00`, [
        ['p-sabonete', 'DC-SB90', q(2000), 1.78 + n * 0.01], ['p-creme', 'DC-CD90', q(1000), 3.85 + n * 0.02], ['p-cafe', 'DC-CF500', q(600), 14.6 + n * 0.15],
      ], 150),
      notaReposicao(`n-${2210 + seq}`, 'f-norte', 2210 + seq, `${mes}-${dia}T15:15:00-03:00`, [
        ['p-pilha', 'UN-AA4', q(400), 9.7 + n * 0.05], ['p-fita', 'UN-FT45', q(500), 4.15], ['p-guarda', 'UN-GCA', q(150), 21.8 + n * 0.1], ['p-copos', 'UN-CP200', q(600), 5.55],
      ]),
    ];
  }).flat();
}

const RECENTES: NotaDemo[] = [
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
    aliquotaCreditoCbsSimples: 1.2,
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
    aliquotaCreditoCbsSimples: 1.2,
    itens: [
      { produtoId: 'p-garrafa', codigoFornecedor: 'CL-GT500', quantidade: 24, valorUnitario: 29.9 },
      { produtoId: 'p-protetor', codigoFornecedor: 'CL-PS50', quantidade: 36, valorUnitario: 28.1, icmsSt: 54 },
    ],
  },
];

/** Seis meses de notas: reposição antiga, as compras recentes de outubro e novembro e o abastecimento quinzenal. */
export const NOTAS: NotaDemo[] = [
  ...HISTORICO,
  ...RECENTES,
  ...abastecimentoMensal('2026-10', 4, 2),
  ...abastecimentoMensal('2026-11', 5, 2),
].sort((a, b) => a.emitidaEm.localeCompare(b.emitidaEm));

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
