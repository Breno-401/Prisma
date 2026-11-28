import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareSuppliers, supplementComparison } from '../src/lib/commercial-scenarios.ts';

test('Simples tradicional never deducts IBS/CBS purchase credits',()=>{
  const result=compareSuppliers('simples',true);
  assert.deepEqual(result.suppliers.map(s=>s.netCost),[1000,1050]);
  assert.deepEqual(result.suppliers.map(s=>s.consideredCredit),[0,0]);
  assert.equal(result.preferred,'A');
});
test('regular regime requires the explicit eligibility hypothesis',()=>{
  assert.deepEqual(compareSuppliers('regular',false).suppliers.map(s=>s.netCost),[1000,1050]);
  const result=compareSuppliers('regular',true);
  assert.deepEqual(result.suppliers.map(s=>s.netCost),[970,950]);
  assert.equal(result.preferred,'B');
  assert.equal(result.difference,20);
});
test('supplement unit economics use the simulated yield and declared protein',()=>{
  const [a,b]=supplementComparison();
  assert.deepEqual([a.servings,b.servings],[20,30]);
  assert.deepEqual([a.totalProtein,b.totalProtein],[360,720]);
  assert.equal(a.pricePerProteinGram,0.25);
  assert.ok(Math.abs(b.pricePerProteinGram-1/6)<1e-12);
  assert.ok(Math.abs(a.contribution-27.8)<1e-10);
  assert.ok(Math.abs(b.contribution-32.4)<1e-10);
});
