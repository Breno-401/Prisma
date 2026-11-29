import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simular, simularAno } from '../src/tributacao/calculo.ts';
import {
  creditoPorFornecedor, estimarVendasReduzidas, margemPorProduto, reducaoDoNcm, resumirNotas, trocasDeFornecedor, viradaPorCompras, viradaPorFornecedorRegular,
} from '../src/tributacao/notas.ts';
import { CREDITO_FORNECEDOR_SIMPLES_PADRAO } from '../src/tributacao/parametros.ts';

const regular = { id: 'f-reg', nome: 'Atacado Regular', simples: false };
const simples = { id: 'f-sim', nome: 'Comercial Simples', simples: true };
const item = (produtoId, ncm, quantidade, valorTotal) => ({ produtoId, descricao: produtoId, ncm, quantidade, valorTotal });

const notas = [
  { id: 'n1', emitidaEm: '2026-10-05T10:00:00-03:00', fornecedor: regular, itens: [item('cabo', '85444200', 10, 1_000), item('banana', '08039000', 50, 500)] },
  { id: 'n2', emitidaEm: '2026-11-10T10:00:00-03:00', fornecedor: simples, itens: [item('cabo', '85444200', 10, 950)] },
  { id: 'n3', emitidaEm: '2026-11-20T10:00:00-03:00', fornecedor: regular, itens: [item('caneta', '96081000', 100, 550)] },
];

const entradaBase = () => ({
  porte: 'EPP', atividades: [{ anexo: 'I', faturamentoMensal: 50_000 }], folhaMensal: 0, comprasPercentual: 40,
  comprasFornecedorSimples: 0, creditoFornecedorSimples: CREDITO_FORNECEDOR_SIMPLES_PADRAO, comprasReduzidas: [],
  vendasEmpresas: 0, vendasReduzidas: [], tratamentoPreco: 'REPASSAR',
});

test('NCM: prefixo mais longo decide a redução', () => {
  assert.equal(reducaoDoNcm('0803.90.00'), 'HORTICOLAS');
  assert.equal(reducaoDoNcm('07133319'), 'CESTA_BASICA');
  assert.equal(reducaoDoNcm('30049099'), 'MEDICAMENTOS_REDUCAO');
  assert.equal(reducaoDoNcm('85444200'), null);
});

test('resumo das notas: média mensal, % do faturamento, fornecedor do Simples e NCM reduzido', () => {
  const r = resumirNotas(notas, 10_000);
  assert.equal(r.quantidadeNotas, 3);
  assert.equal(r.quantidadeFornecedores, 2);
  assert.equal(r.meses, 2);
  assert.equal(r.total, 3_000);
  assert.equal(r.comprasMensais, 1_500);
  assert.equal(r.comprasPercentual, 15);
  assert.ok(Math.abs(r.fornecedorSimplesPercentual - (950 / 3_000) * 100) < 1e-9);
  assert.deepEqual(r.comprasReduzidas.map((l) => l.tipo), ['HORTICOLAS']);
  assert.ok(Math.abs(r.comprasReduzidas[0].percentual - (500 / 3_000) * 100) < 1e-9);
  assert.deepEqual(r.fornecedores.map((f) => [f.fornecedor.id, f.valor, f.notas]), [['f-reg', 2_050, 2], ['f-sim', 950, 1]]);
  assert.deepEqual(r.itensReduzidos.map((i) => [i.produtoId, i.tipo, i.valor]), [['banana', 'HORTICOLAS', 500]]);
  assert.equal(r.quantidadeProdutos, 3);
  assert.equal(resumirNotas([], 10_000), null);
  assert.equal(resumirNotas(notas, 0).comprasPercentual, null);
});

test('vendas com regra própria estimadas pela quantidade comprada × preço de venda', () => {
  const produtos = [
    { id: 'cabo', descricao: 'Cabo', ncm: '85444200', precoVenda: 20 },
    { id: 'banana', descricao: 'Banana', ncm: '08039000', precoVenda: 15 },
    { id: 'caneta', descricao: 'Caneta', ncm: '96081000', precoVenda: null },
  ];
  const v = estimarVendasReduzidas(notas, produtos);
  // cabo: 20 un. × 20 = 400; banana: 50 × 15 = 750; caneta sem preço fica de fora
  assert.equal(v.receitaEstimada, 1_150);
  assert.deepEqual(v.linhas.map((l) => l.tipo), ['HORTICOLAS']);
  assert.ok(Math.abs(v.linhas[0].percentual - (750 / 1_150) * 100) < 1e-9);
  assert.equal(estimarVendasReduzidas(notas, []), null);
});

test('crédito por fornecedor: anualizado; Simples gera só o crédito limitado', () => {
  const lista = creditoPorFornecedor(notas, CREDITO_FORNECEDOR_SIMPLES_PADRAO, 'REPASSAR');
  const reg = lista.find((l) => l.fornecedor.id === 'f-reg');
  const sim = lista.find((l) => l.fornecedor.id === 'f-sim');
  // 2 meses de notas: anualizar × 6. Banana tem alíquota zero.
  assert.ok(Math.abs(reg.comprasAnuais - 2_050 * 6) < 1e-9);
  assert.ok(Math.abs(reg.credito - (1_000 + 550) * 0.113 * 6) < 1e-6);
  assert.ok(Math.abs(sim.credito - 950 * (CREDITO_FORNECEDOR_SIMPLES_PADRAO / 100) * 6) < 1e-6);
  assert.ok(Math.abs(sim.creditoSeRegular - 950 * 0.113 * 6) < 1e-6);
});

test('troca de fornecedor: custo líquido do regular fica abaixo do Simples mais barato no bruto', () => {
  const trocas = trocasDeFornecedor(notas, CREDITO_FORNECEDOR_SIMPLES_PADRAO, 'REPASSAR');
  assert.equal(trocas.length, 1);
  const t = trocas[0];
  assert.equal(t.produtoId, 'cabo');
  assert.equal(t.atual.fornecedor.id, 'f-sim');
  assert.equal(t.melhor.fornecedor.id, 'f-reg');
  const liquidoSimples = 95 - 95 * (CREDITO_FORNECEDOR_SIMPLES_PADRAO / 100);
  const liquidoRegular = 100 - 100 * 0.113;
  assert.ok(Math.abs(t.ganhoUnitario - (liquidoSimples - liquidoRegular)) < 1e-9);
});

test('margem por produto: tradicional, híbrido mantendo e repassando', () => {
  const entrada = entradaBase();
  const r = simular(entrada);
  const ano = r.anos[0];
  const [m] = margemPorProduto([{ id: 'caneta', descricao: 'Caneta', ncm: '96081000', precoVenda: 10 }], notas, ano, r.rbt12, CREDITO_FORNECEDOR_SIMPLES_PADRAO);
  const das = ano.tradicional.total / r.rbt12;
  const residual = ano.hibrido.dasResidual / r.rbt12;
  assert.equal(m.custo, 5.5);
  assert.ok(Math.abs(m.tradicional.margem - (10 - 5.5 - 10 * das)) < 1e-9);
  const debito = (10 / 1.113) * 0.113;
  const creditoManter = (5.5 / 1.113) * 0.113;
  assert.ok(Math.abs(m.hibridoMantendo.margem - (10 - 5.5 - (10 * residual + debito - creditoManter))) < 1e-9);
  assert.ok(Math.abs(m.hibridoRepassando.preco - 11.13) < 1e-9);
  assert.ok(Math.abs(m.hibridoRepassando.margem - (10 - 5.5 - 10 * residual + 5.5 * 0.113)) < 1e-9);
  assert.deepEqual(margemPorProduto([{ id: 'x', descricao: 'Sem compra', ncm: '1', precoVenda: 5 }], notas, ano, r.rbt12, 1), []);
});

test('ponto de virada por compras: no ponto, os dois cenários empatam', () => {
  const entrada = entradaBase();
  const v = viradaPorCompras(entrada);
  assert.equal(v.curva.length, 51);
  assert.ok(v.virada > 0 && v.virada < 100, String(v.virada));
  const r = simularAno({ ...entrada, comprasPercentual: v.virada }, 2027);
  assert.ok(Math.abs(r.diferenca) < 0.01);
  assert.ok(simularAno({ ...entrada, comprasPercentual: v.virada - 1 }, 2027).diferenca > 0);
});

test('ponto de virada: sem crédito possível, o híbrido nunca compensa', () => {
  const v = viradaPorCompras({ ...entradaBase(), comprasReduzidas: [{ tipo: 'HORTICOLAS', percentual: 100 }] });
  assert.equal(v.virada, null);
  assert.equal(v.sempreCompensa, false);
});

test('ponto de virada por fornecedor regular é decrescente no híbrido', () => {
  const v = viradaPorFornecedorRegular({ ...entradaBase(), comprasPercentual: 90 });
  assert.ok(v.curva[0].hibrido > v.curva.at(-1).hibrido);
  assert.equal(v.curva[0].tradicional, v.curva.at(-1).tradicional);
});
