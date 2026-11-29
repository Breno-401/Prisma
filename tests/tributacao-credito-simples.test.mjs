import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creditoSimplesInicial, editarCreditoSimples, lerCreditoSimples } from '../src/tributacao/credito-simples.ts';
import { simular, simularAno } from '../src/tributacao/calculo.ts';
import { creditoPorFornecedor, margemPorProduto } from '../src/tributacao/notas.ts';

const entrada = (credito) => ({
  porte: 'ME', atividades: [{ anexo: 'I', faturamentoMensal: 10_000 }], folhaMensal: 0,
  comprasPercentual: 50, comprasFornecedorSimples: 100,
  creditoFornecedorSimples: lerCreditoSimples(credito), comprasReduzidas: [],
  vendasEmpresas: 0, vendasReduzidas: [], tratamentoPreco: 'REPASSAR',
});
const nota = (simples = true, ano = 2026) => ({
  id: 'nota-ficticia', emitidaEm: `${ano}-11-10`, fornecedor: { id: 'fornecedor', nome: 'Fictício', simples },
  itens: [{ produtoId: 'p1', descricao: 'Item fictício', ncm: '85444200', quantidade: 10, valorTotal: 1_000 }],
});
const perto = (atual, esperado) => assert.ok(Math.abs(atual - esperado) < 1e-8, `${atual} != ${esperado}`);

test('sem CBS documental, a hipótese inicia como estimativa, sem confirmar crédito fiscal', () => {
  const estado = creditoSimplesInicial();
  assert.equal(estado.origem, 'estimativa');
  assert.equal(lerCreditoSimples(estado), 1.1625);
});

test('digitar inclusive o valor padrão registra origem manual e restaurar recupera a estimativa', () => {
  const manual = editarCreditoSimples('1,1625');
  assert.equal(manual.origem, 'manual');
  assert.equal(lerCreditoSimples(manual), 1.1625);
  assert.equal(creditoSimplesInicial().origem, 'estimativa');
  assert.equal(editarCreditoSimples('2.3456').valor, '2.3456');
  assert.equal(lerCreditoSimples(editarCreditoSimples('2.3456')), 2.3456);
});

test('zero explícito difere de ausência e não volta ao percentual padrão', () => {
  const zero = editarCreditoSimples('0');
  assert.equal(zero.origem, 'manual');
  assert.equal(lerCreditoSimples(zero), 0);
  assert.equal(lerCreditoSimples(editarCreditoSimples('')), null);
  assert.equal(lerCreditoSimples(editarCreditoSimples('  ')), null);
  assert.equal(simular(entrada(zero)).anos[0].hibrido.cbs.credito, 0);
});

test('percentuais inválidos não se tornam estimativa nem um número tributário válido', () => {
  for (const valor of ['texto', '-1', '100,0001', '1,16251', 'Infinity', 'NaN']) {
    assert.equal(lerCreditoSimples(editarCreditoSimples(valor)), undefined, valor);
  }
  assert.equal(lerCreditoSimples(editarCreditoSimples('100')), 100);
});

test('a edição manual é aplicada uma única vez na CBS e não altera o DAS tradicional', () => {
  const antes = simular(entrada(creditoSimplesInicial())).anos[0];
  const depois = simular(entrada(editarCreditoSimples('2'))).anos[0];
  // 120.000 de receita anual × 50% de compras × 2% = 1.200 de crédito.
  perto(depois.hibrido.cbs.credito, 1_200);
  perto(antes.hibrido.cbs.credito, 697.5);
  perto(depois.hibrido.total - antes.hibrido.total, -502.5);
  assert.deepEqual(depois.tradicional, antes.tradicional);
  assert.equal(depois.hibrido.ibs.credito, 0);
});

test('a hipótese de fornecedor do Simples não afeta crédito de fornecedor regular', () => {
  const regular = (valor) => simular({ ...entrada(editarCreditoSimples(valor)), comprasFornecedorSimples: 0 });
  assert.deepEqual(regular('0'), regular('25'));
  const a = creditoPorFornecedor([nota(false)], 0, 'REPASSAR');
  const b = creditoPorFornecedor([nota(false)], 25, 'REPASSAR');
  assert.deepEqual(a, b);
});

test('notas históricas sem CBS continuam estimativas nas projeções, sem criar crédito documental', () => {
  for (const anoNota of [2026, 2027, 2029, 2033]) {
    // Mudar a data da amostra, sem fatos de CBS, não cria informação fiscal.
    const estado = creditoSimplesInicial();
    assert.equal(estado.origem, 'estimativa');
    const lista = creditoPorFornecedor([nota(true, anoNota)], lerCreditoSimples(estado), 'REPASSAR');
    perto(lista[0].credito, 139.5); // 1.000 × 12 meses × 1,1625%.
  }
  for (const anoCenario of [2027, 2028, 2029, 2032, 2033]) {
    const resultado = simularAno(entrada(editarCreditoSimples('2')), anoCenario);
    perto(resultado.hibrido.cbs.credito, 1_200);
    assert.ok(resultado.tradicional.total > 0);
  }
});

test('fornecedores e margem usam a edição manual; o cenário sem direito mantém sua margem', () => {
  const notas = [nota()];
  const hipotese = lerCreditoSimples(editarCreditoSimples('2'));
  const lista = creditoPorFornecedor(notas, hipotese, 'REPASSAR');
  perto(lista[0].credito, 240); // 1.000 × 12 × 2%.
  const produtos = [{ id: 'p1', descricao: 'Item fictício', ncm: '85444200', precoVenda: 200 }];
  const resultado = simular(entrada(editarCreditoSimples('2')));
  const com = margemPorProduto(produtos, notas, resultado.anos[0], resultado.rbt12, hipotese)[0];
  const sem = margemPorProduto(produtos, notas, resultado.anos[0], resultado.rbt12, 0)[0];
  perto(com.hibridoRepassando.margem - sem.hibridoRepassando.margem, 2);
  assert.deepEqual(com.tradicional, sem.tradicional);
});
