import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerDecimal } from '../src/lib/entrada.ts';
import { simular } from '../src/tributacao/calculo.ts';
import { creditoPorFornecedor, margemPorProduto, resumirNotas } from '../src/tributacao/notas.ts';
import { dadosLojaParaConsulta } from '../src/lib/demo/tributacao.ts';
import { LOJA, FORNECEDORES, PRODUTOS, NOTAS, PARAMETROS_INICIAIS, TRIBUTARIOS_INICIAIS } from '../src/lib/demo/dados.ts';

const nota = (valor, aliquota, simples = true) => ({
  id: `nota-${valor}`, emitidaEm: '2026-11-10', aliquotaCreditoCbsSimples: aliquota,
  fornecedor: { id: `fornecedor-${valor}`, nome: 'Fictício', simples },
  itens: [{ produtoId: 'p1', descricao: 'Item fictício', ncm: '85444200', quantidade: 10, valorTotal: valor }],
});
const entrada = (credito) => ({
  porte: 'ME', atividades: [{ anexo: 'I', faturamentoMensal: 10_000 }], folhaMensal: 0,
  comprasPercentual: 50, comprasFornecedorSimples: 100,
  creditoFornecedorSimples: credito, comprasReduzidas: [], vendasEmpresas: 0,
  vendasReduzidas: [], tratamentoPreco: 'REPASSAR',
});
const perto = (atual, esperado) => assert.ok(Math.abs(atual - esperado) < 1e-8, `${atual} != ${esperado}`);

test('notas da demonstração chegam ao resumo com o percentual fiscal mockado, sem usar o padrão fixo', () => {
  const estado = { loja: LOJA, fornecedores: FORNECEDORES, produtos: PRODUTOS, notas: NOTAS,
    parametros: PARAMETROS_INICIAIS, tributarios: TRIBUTARIOS_INICIAIS, precos: {}, margens: {} };
  const dados = dadosLojaParaConsulta(estado);
  const resumo = resumirNotas(dados.notas, dados.faturamentoMensal);
  assert.ok(resumo.creditoFornecedorSimplesPercentual > 1.05 && resumo.creditoFornecedorSimplesPercentual < 1.2);
  assert.ok(resumo.notasComCreditoSimples > 0);
  const n = NOTAS.find((n) => n.aliquotaCreditoCbsSimples != null);
  assert.equal(dados.notas.find((x) => x.id === n.id).aliquotaCreditoCbsSimples, n.aliquotaCreditoCbsSimples);
});

test('preenchimento das notas mockadas usa média dos percentuais ponderada pelo valor das compras do Simples', () => {
  const resumo = resumirNotas([nota(100, 1), nota(300, 2), nota(1_000, 99, false)], 10_000);
  assert.equal(resumo.creditoFornecedorSimplesPercentual, 1.75);
  assert.equal(resumo.notasComCreditoSimples, 2);
});

test('crédito zero nas notas preenche zero; dado ausente ou inválido aciona a estimativa', () => {
  assert.equal(resumirNotas([nota(100, 0)], 10_000).creditoFornecedorSimplesPercentual, 0);
  for (const valor of [undefined, null, NaN, Infinity, -1, 101]) {
    assert.equal(resumirNotas([nota(100, valor)], 10_000).creditoFornecedorSimplesPercentual, null);
  }
  assert.equal(resumirNotas([nota(100, 1), nota(300, undefined)], 10_000).creditoFornecedorSimplesPercentual, null);
  assert.equal(resumirNotas([nota(100, 2, false)], 10_000).creditoFornecedorSimplesPercentual, null);
});

test('edição manual substitui o percentual das notas e chega uma única vez aos cálculos', () => {
  const dasNotas = resumirNotas([nota(100, 1), nota(300, 2)], 10_000).creditoFornecedorSimplesPercentual;
  const antes = simular(entrada(dasNotas)).anos[0];
  const depois = simular(entrada(lerDecimal('2', 4))).anos[0];
  perto(antes.hibrido.cbs.credito, 1_050);
  perto(depois.hibrido.cbs.credito, 1_200);
  perto(depois.hibrido.total - antes.hibrido.total, -150);
  assert.deepEqual(depois.tradicional, antes.tradicional);
  assert.equal(simular(entrada(lerDecimal('0', 4))).anos[0].hibrido.cbs.credito, 0);
});

test('o campo automático preserva quatro casas e diferencia zero de vazio', () => {
  assert.equal(lerDecimal('1,1625', 4), 1.1625);
  assert.equal(lerDecimal('0', 4), 0);
  assert.equal(lerDecimal('', 4), null);
  assert.equal(lerDecimal('1,16251', 4), undefined);
});

test('fornecedores e margem continuam respeitando a edição manual sem crédito no tradicional', () => {
  const notas = [nota(1_000, 1.75)];
  perto(creditoPorFornecedor(notas, 2, 'REPASSAR')[0].credito, 240);
  const produtos = [{ id: 'p1', descricao: 'Item fictício', ncm: '85444200', precoVenda: 200 }];
  const resultado = simular(entrada(2));
  const com = margemPorProduto(produtos, notas, resultado.anos[0], resultado.rbt12, 2)[0];
  const sem = margemPorProduto(produtos, notas, resultado.anos[0], resultado.rbt12, 0)[0];
  perto(com.hibridoRepassando.margem - sem.hibridoRepassando.margem, 2);
  assert.deepEqual(com.tradicional, sem.tradicional);
  assert.deepEqual(simular({ ...entrada(0), comprasFornecedorSimples: 0 }), simular({ ...entrada(20), comprasFornecedorSimples: 0 }));
});
