import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareSuppliers} from '../src/lib/commercial-scenarios.ts';

test('unified comparison preserves paid cash and potential credits through every regime/eligibility transition', () => {
  for (const [regime, eligible] of [['simples',false],['regular',false],['regular',true],['simples',true],['regular',false]]) {
    const comparison = compareSuppliers(regime, eligible);
    assert.deepEqual(comparison.suppliers.map(s => s.purchase), [1000,1050]);
    assert.deepEqual(comparison.suppliers.map(s => s.potentialCredit), [30,120]);
    for (const supplier of comparison.suppliers) {
      assert.equal(supplier.netCost + supplier.consideredCredit, supplier.purchase, 'the same credit is deducted exactly once');
      assert.equal(supplier.consideredCredit, comparison.useCredits ? supplier.potentialCredit : 0);
    }
  }
});

test('unified comparison changes the economic advantage from A50 to B40 only under eligible hybrid hypothesis', () => {
  for (const [regime,eligible] of [['simples',false],['simples',true],['regular',false]]) {
    const result = compareSuppliers(regime, eligible);
    assert.equal(result.preferred, 'A');
    assert.equal(result.difference, 50);
    assert.deepEqual(result.suppliers.map(s => s.netCost), [1000,1050]);
  }
  const eligible = compareSuppliers('regular',true);
  assert.equal(eligible.preferred,'B');
  assert.equal(eligible.difference,40);
  assert.deepEqual(eligible.suppliers.map(s => s.netCost),[970,930]);
  assert.equal(eligible.suppliers[1].purchase - eligible.suppliers[0].purchase,50, 'B still requires more cash');
});
