import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comparePrices, defaultPricingInputs } from '../src/lib/pricing-simulator.ts';

test('exemplo mostra dinheiro perdido e potes inteiros sem arredondar por unidade', () => {
  const r = comparePrices(defaultPricingInputs);
  assert.equal(r.valid, true);
  assert.ok(Math.abs(r.current.monthly - 3950.8) < 1e-8);
  assert.ok(Math.abs(r.comparison.fees - 7.992) < 1e-8);
  assert.ok(Math.abs(r.unitDifference - 27.6) < 1e-8);
  assert.equal(r.requiredUnits, 332);
  assert.equal(r.additionalUnits, 232);
  assert.ok(r.requiredUnits * r.comparison.contribution >= r.current.monthly);
  assert.ok((r.requiredUnits - 1) * r.comparison.contribution < r.current.monthly);
});
test('prejuízo ou sobra zero não produzem volume impossível', () => {
  for (const comparisonPrice of [70, 100]) {
    const r = comparePrices({ ...defaultPricingInputs, acquisitionCost: 92, comparisonPrice });
    assert.equal(r.requiredUnits, null);
    assert.equal(r.additionalUnits, null);
    assert.equal(r.kind, comparisonPrice === 70 ? 'loss' : 'zero');
  }
});
test('preço maior, igual e base com prejuízo recebem interpretações distintas', () => {
  assert.equal(comparePrices({ ...defaultPricingInputs, comparisonPrice: 140 }).kind, 'improved');
  assert.equal(comparePrices({ ...defaultPricingInputs, comparisonPrice: 129.9 }).kind, 'unchanged');
  const r = comparePrices({ ...defaultPricingInputs, currentPrice: 70 });
  assert.equal(r.kind, 'baseline-loss');
  assert.equal(r.requiredUnits, null);
});
test('zero vendas, taxa máxima e entradas inválidas têm resultados finitos', () => {
  assert.equal(comparePrices({ ...defaultPricingInputs, monthlyUnits: 0 }).requiredUnits, null);
  assert.equal(comparePrices({ ...defaultPricingInputs, variableRate: 1 }).kind, 'loss');
  for (const patch of [{ currentPrice: NaN }, { acquisitionCost: -1 }, { monthlyUnits: 1.5 }, { variableRate: 1.01 }, { comparisonPrice: Infinity }]) {
    assert.equal(comparePrices({ ...defaultPricingInputs, ...patch }).valid, false);
  }
});
test('quantidade mensal escala a meta e volumes sem precisão segura são omitidos', () => {
  const doubled = comparePrices({ ...defaultPricingInputs, monthlyUnits: 200 });
  assert.equal(doubled.requiredUnits, 664);
  assert.equal(doubled.additionalUnits, 464);
  const extreme = comparePrices({ currentPrice: 1_000_000, comparisonPrice: 0.0000002, acquisitionCost: 0, variableRate: 0.99, monthlyUnits: 1_000_000 });
  assert.equal(extreme.valid, true);
  assert.equal(extreme.requiredUnits, null);
});
