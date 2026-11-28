import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareSuppliers, investedCapital, supplementComparison } from '../src/lib/commercial-scenarios.ts';

test('Simples tradicional never deducts IBS/CBS purchase credits',()=>{
  const result=compareSuppliers('simples',true);
  assert.deepEqual(result.suppliers.map(s=>s.netCost),[1000,1050]);
  assert.deepEqual(result.suppliers.map(s=>s.consideredCredit),[0,0]);
  assert.equal(result.preferred,'A');
});
test('regular regime requires the explicit eligibility hypothesis',()=>{
  assert.deepEqual(compareSuppliers('regular',false).suppliers.map(s=>s.netCost),[1000,1050]);
  const result=compareSuppliers('regular',true);
  assert.deepEqual(result.suppliers.map(s=>s.netCost),[970,930]);
  assert.equal(result.preferred,'B');
  assert.equal(result.difference,40);
});
test('capital investido não é perda e valida entradas',()=>{
  assert.equal(investedCapital(50,60),3000);
  assert.equal(investedCapital(0,60),0);
  assert.equal(investedCapital(-1,60),null);
  assert.equal(investedCapital(1.5,60),null);
  assert.equal(investedCapital(50,NaN),null);
});

test('comparação de whey distingue embalagem, rendimento e contribuição', () => {
  const [a, b] = supplementComparison();
  assert.deepEqual([a.servings, b.servings], [20, 30]);
  assert.deepEqual([a.pricePerServing, b.pricePerServing], [4.5, 4]);
  assert.equal(a.pricePerProteinGram, 0.25);
  assert.ok(Math.abs(b.pricePerProteinGram - 1 / 6) < 1e-10);
  assert.ok(Math.abs(a.contribution - 27.8) < 1e-10);
  assert.ok(Math.abs(b.contribution - 32.4) < 1e-10);
});
