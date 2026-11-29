import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FORNECEDORES, LOJA, NOTAS, PARAMETROS_INICIAIS, PRODUTOS, TRIBUTARIOS_INICIAIS } from '../src/lib/demo/dados.ts';
import { analisar, custoItem, oportunidades, precificacao, precoSugerido, simular, tributario } from '../src/lib/demo/motor.ts';

const estado = (mudancas = {}) => ({
  loja: LOJA, fornecedores: FORNECEDORES, produtos: PRODUTOS, notas: NOTAS,
  precos: {}, margens: {}, parametros: PARAMETROS_INICIAIS, tributarios: TRIBUTARIOS_INICIAIS, ...mudancas,
});

test('demo engine matches the landing example and the Kotlin formulas', () => {
  const exemplo = { impostosVenda: 8, taxasPagamento: 0, comissoes: 0, outrasVariaveis: 0, despesasFixasMensais: 0, faturamentoMensal: null, margemDesejada: 0 };
  assert.equal(analisar(80, 129.9, exemplo).contribuicao, 39.508);
  assert.equal(analisar(80, 99.9, exemplo).contribuicao, 11.908);
  // 950 + 20 frete − 10 desconto = 960 ÷ 20 = 48
  assert.equal(custoItem(NOTAS.find((n) => n.id === 'n-10410').itens[0]).custoUnitario, 48);
  // 48 ÷ (1 − (10,5% variáveis + 15% fixas + 10% margem))
  assert.equal(precoSugerido(48, PARAMETROS_INICIAIS), 74.42);
});

test('demo data shows every pricing situation', () => {
  const porId = Object.fromEntries(precificacao(estado()).produtos.map((p) => [p.id, p.situacao]));
  assert.equal(porId['p-panos'], 'PREJUIZO');
  assert.equal(porId['p-mochila'], 'ABAIXO_DA_META');
  assert.equal(porId['p-lampada'], 'ABAIXO_DA_META');
  assert.equal(porId['p-fone'], 'NA_META');
  assert.equal(porId['p-caderno'], 'SEM_PRECO');
});

test('supplier comparison and opportunities use the most recent purchase', () => {
  const fone = tributario(estado()).comparacao.find((c) => c.produtoId === 'p-fone');
  assert.equal(fone.ofertas[0].fornecedor, 'Atacado Central');
  assert.equal(fone.economiaUnitaria, 6.8);

  const painel = oportunidades(estado());
  assert.equal(painel.oportunidades[0].tipo, 'FORNECEDOR_MAIS_BARATO');
  assert.equal(painel.oportunidades[0].impactoLote, 136); // 6,80 × 20 un.
  assert.ok(painel.oportunidades.some((o) => o.tipo === 'PREJUIZO' && o.produtoId === 'p-panos'));
  assert.equal(painel.produtosSemPreco, 1);
});

test('credits and typed values change the numbers live', () => {
  const comCredito = estado({ tributarios: { ...TRIBUTARIOS_INICIAIS, creditaIcms: true } });
  // (960 − 161,50 ICMS) ÷ 20 = 39,925 contra (618 − 105,06) ÷ 15 = 34,196
  assert.equal(tributario(comCredito).comparacao.find((c) => c.produtoId === 'p-fone').economiaUnitaria, 5.73);

  const novoPreco = estado({ precos: { 'p-panos': 19.9 } });
  assert.notEqual(precificacao(novoPreco).produtos.find((p) => p.id === 'p-panos').situacao, 'PREJUIZO');

  const simulacao = simular(estado(), 'p-fone', null, { desconto: 10 });
  assert.equal(simulacao.simulacao.nova.preco, 71.91);
  assert.ok(simulacao.simulacao.volumeCompensatorio > 1);
});
