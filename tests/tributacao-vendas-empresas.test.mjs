import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as notas from '../src/tributacao/notas.ts';
import { simular } from '../src/tributacao/calculo.ts';
import { dadosLojaParaConsulta } from '../src/lib/demo/tributacao.ts';
import { NOTAS_VENDA } from '../src/lib/demo/dados.ts';

const venda = (id, valorTotal, destinatarioTipo) => ({ id, emitidaEm: '2026-11-10', valorTotal, destinatarioTipo });

test('notas de saída mockadas atravessam o adaptador e preenchem vinte e cinco por cento', () => {
  const dados = dadosLojaParaConsulta({ loja: { nome: 'Mock', regime: 'SIMPLES_NACIONAL' },
    produtos: [], notas: [], notasVenda: NOTAS_VENDA, precos: {}, parametros: { faturamentoMensal: 10_000 } });
  const r = notas.resumirVendasEmpresas(dados.notasVenda);
  assert.equal(r.percentual, 25);
  assert.equal(r.totalEmpresas, 3_000);
  assert.equal(r.total, 12_000);
});

test('percentual de vendas para CNPJ usa valor vendido, não quantidade de notas', () => {
  assert.equal(typeof notas.resumirVendasEmpresas, 'function');
  const r = notas.resumirVendasEmpresas([venda('1', 1_000, 'CNPJ'), venda('2', 3_000, 'CPF')]);
  assert.equal(r.percentual, 25);
  assert.equal(r.total, 4_000);
  assert.equal(r.totalEmpresas, 1_000);
  assert.equal(r.quantidadeNotas, 2);
});

test('vendas somente para CPF preenchem zero e somente CNPJ preenchem cem', () => {
  assert.equal(notas.resumirVendasEmpresas([venda('1', 100, 'CPF')]).percentual, 0);
  assert.equal(notas.resumirVendasEmpresas([venda('1', 100, 'CNPJ')]).percentual, 100);
});

test('ausência de vendas, destinatário desconhecido ou total inválido não se tornam zero automático', () => {
  for (const lista of [[], [venda('1', 100, undefined)], [venda('1', 0, 'CPF')], [venda('1', NaN, 'CNPJ')],
    [venda('1', -1, 'CNPJ')], [venda('1', 100, 'CPF'), venda('2', 100, null)]]) {
    assert.equal(notas.resumirVendasEmpresas(lista), null);
  }
});

test('editar o percentual continua sendo contexto e preserva os cálculos tributários', () => {
  const entrada = { porte: 'ME', atividades: [{ anexo: 'I', faturamentoMensal: 10_000 }], folhaMensal: 0,
    comprasPercentual: 50, comprasFornecedorSimples: 100, creditoFornecedorSimples: 1.2,
    comprasReduzidas: [], vendasEmpresas: 25, vendasReduzidas: [], tratamentoPreco: 'REPASSAR' };
  assert.deepEqual(simular(entrada), simular({ ...entrada, vendasEmpresas: 60 }));
});
