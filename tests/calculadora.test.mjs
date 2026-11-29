import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calcularPreco } from '../src/lib/calculadora/calculo.ts';
import { classificarPreco, precoDeMercado, quartil } from '../src/lib/calculadora/mercado.ts';
import { prePreencher } from '../src/lib/calculadora/preenchimento.ts';
import { dasEfetivo, tributosPorDentro } from '../src/lib/calculadora/tributos.ts';

const mock = JSON.parse(readFileSync(new URL('../src/lib/demo/mock-notas.json', import.meta.url), 'utf8'));
const c2 = (v) => Math.round(v * 100) / 100;

// Exemplo da especificação: custo 50, perda 2%, DF 15%, comissão 3%, cartão 2,5%, outros 1%, lucro 10%, RBT12 600 mil.
const exemplo = {
  regime: 'SIMPLES', modo: 'DENTRO_DAS', ano: 2027, rbt12: 600_000, custoCompra: 50, creditoNota: 0, estimarCredito: true,
  icmsSt: false, redutor: 'PADRAO', impostoSeletivo: 0, perda: 2, despesasFixasMensais: 7_500, faturamentoMensal: 50_000,
  comissao: 3, taxaCartao: 2.5, embalagem: 0, outros: 1, lucro: 10, tributosDentroAlterado: null,
};

test('effective DAS from RBT12 matches Annex I', () => {
  assert.equal(c2(dasEfetivo(600_000)), 7.19);
  assert.equal(dasEfetivo(150_000), 4);
  assert.equal(dasEfetivo(5_000_000), null);
});

test('Simples with IBS/CBS inside the DAS reproduces the spec example (R$ 83,18)', () => {
  const r = calcularPreco(exemplo);
  assert.equal(r.credito, 0);
  assert.equal(c2(r.custoAjustado), 51);
  assert.equal(Math.round(r.markupDivisor * 10_000) / 10_000, 0.6131);
  assert.equal(c2(r.precoFinal), 83.18);
  assert.equal(r.tributosPorFora, 0);
});

test('hybrid Simples in 2027 reproduces the spec example (R$ 81,70)', () => {
  const r = calcularPreco({ ...exemplo, modo: 'REGIME_REGULAR' });
  assert.equal(c2(r.credito), 5.08);
  assert.equal(c2(r.custoAjustado), 45.82);
  assert.equal(c2(r.tributosDentro.total), 6.08);
  assert.equal(Math.round(r.markupDivisor * 10_000) / 10_000, 0.6242);
  assert.equal(c2(r.precoBase), 73.4);
  assert.equal(c2(r.tributosPorFora), 8.29);
  assert.equal(c2(r.precoFinal), 81.7);
  // Onde vai cada real fecha com o preço final.
  assert.equal(c2(r.partes.reduce((s, p) => s + p.valor, 0)), c2(r.precoFinal));
});

test('2026 keeps CBS/IBS out of the price and the hybrid option is not available yet', () => {
  const r = calcularPreco({ ...exemplo, ano: 2026, modo: 'REGIME_REGULAR' });
  assert.equal(r.modoAplicado, 'DENTRO_DAS');
  assert.equal(r.tributosPorFora, 0);
  assert.equal(c2(r.precoFinal), 83.18);
});

test('blocks the simulation when the divisor is zero or negative, and clamps loss to 0–100%', () => {
  // 15 + 6,5 + 7,19 + 72 = 100,69% do preço
  const bloqueado = calcularPreco({ ...exemplo, lucro: 72 });
  assert.equal(bloqueado.bloqueado, true);
  assert.equal(bloqueado.precoFinal, 0);
  const perda = calcularPreco({ ...exemplo, perda: 250 });
  assert.equal(c2(perda.custoAjustado), 100);
  assert.ok(perda.precoFinal > 0);
});

test('presumed profit: ICMS-ST purchases have no own ICMS on the sale', () => {
  const comSt = tributosPorDentro({ regime: 'PRESUMIDO', modo: 'REGIME_REGULAR', ano: 2026, rbt12: 0, icmsSt: true });
  const semSt = tributosPorDentro({ regime: 'PRESUMIDO', modo: 'REGIME_REGULAR', ano: 2026, rbt12: 0, icmsSt: false });
  assert.equal(c2(comSt.total), c2(2.28 + 3.65));
  assert.equal(c2(semSt.total), c2(17 + 2.28 + 3.65));
});

test('market price from the mock: IQR removes the outlier, then min, median and max', () => {
  const valores = [149.9, 159.9, 165, 179.9, 189.9, 199, 259.9, 499.9];
  assert.equal(c2(quartil(valores, 0.25) * 1000) / 1000, 163.725);
  assert.equal(c2(quartil(valores, 0.75) * 1000) / 1000, 214.225);

  const esperado = mock.resultadoEsperado;
  const m = prePreencher(mock).mercado;
  assert.equal(m.situacao, 'ok');
  assert.deepEqual(m.outliers, esperado.outliersRemovidos);
  assert.equal(m.minimo, esperado.precoMinimo);
  assert.equal(m.mediana, esperado.precoMediano);
  assert.equal(m.maximo, esperado.precoMaximo);
  assert.equal(m.amostra, esperado.amostra);
  assert.equal(m.emitentes, esperado.emitentes);
  assert.equal(classificarPreco(189.9, m).faixa, 'DENTRO_MERCADO');
  assert.equal(classificarPreco(150, m).faixa, 'ABAIXO_MEDIANA');
  assert.equal(classificarPreco(300, m).faixa, 'ACIMA_MAXIMO');
});

test('pre-fill reads cost, own sales and store data from the notes', () => {
  const p = prePreencher(mock);
  assert.equal(p.compra.custoUnitario, mock.resultadoEsperado.custoAquisicaoPreenchido);
  assert.equal(p.vendas.precoAtual, 189.9);
  assert.equal(p.vendas.quantidade, 4);
  assert.equal(p.loja.regime, 'SIMPLES');
  assert.equal(p.loja.faturamentoMensal, 50_000);
});

test('market data needs 5 sales from 3 sellers and never uses the store itself', () => {
  const poucas = precoDeMercado(mock.notasSaidaMercado.slice(0, 3), { gtin: mock.produto.gtin, cnpjProprio: mock.lojista.cnpj, dataReferencia: '2026-11-25' });
  assert.equal(poucas.situacao, 'insuficiente');
  const proprio = precoDeMercado(mock.notasSaidaMercado, { gtin: mock.produto.gtin, cnpjProprio: '22222222000122', dataReferencia: '2026-11-25' });
  assert.equal(proprio.amostra + (proprio.outliers?.length ?? 0), 6);
});
