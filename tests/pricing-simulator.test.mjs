import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comparePrices, defaultPricingInputs, promotionalPrice } from '../src/lib/pricing-simulator.ts';

test('exemplo mostra dinheiro perdido e peças inteiras sem arredondar por unidade', () => {
  const r = comparePrices(defaultPricingInputs);
  assert.equal(r.valid, true);
  assert.ok(Math.abs(r.current.monthly - 5040) < 1e-8);
  assert.ok(Math.abs(r.comparison.fees - 6.72) < 1e-8);
  assert.ok(Math.abs(r.unitDifference - 33.12) < 1e-8);
  assert.equal(r.requiredUnits, 292);
  assert.equal(r.additionalUnits, 192);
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
  assert.equal(comparePrices({ ...defaultPricingInputs, comparisonPrice: 120 }).kind, 'unchanged');
  const r = comparePrices({ ...defaultPricingInputs, currentPrice: 50 });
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
  assert.equal(doubled.requiredUnits, 584);
  assert.equal(doubled.additionalUnits, 384);
  const extreme = comparePrices({ currentPrice: 1_000_000, comparisonPrice: 0.0000002, acquisitionCost: 0, variableRate: 0.99, monthlyUnits: 1_000_000 });
  assert.equal(extreme.valid, true);
  assert.equal(extreme.requiredUnits, null);
});

test("desconto gera preço monetário e respeita limites",()=>{
 assert.equal(promotionalPrice(120,30),84);
 assert.equal(promotionalPrice(120,0),120);
 assert.equal(promotionalPrice(120,100),0);
 assert.equal(promotionalPrice(99.99,33),66.99);
 assert.ok(Number.isNaN(promotionalPrice(120,101)));
 assert.ok(Number.isNaN(promotionalPrice(NaN,30)));
});
