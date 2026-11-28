import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getIllustrativeComparison } from '../src/lib/pricing-example.ts';

test('the supplied example deducts sales expenses from each selling price', () => {
  const result = getIllustrativeComparison();
  assert.ok(Math.abs(result.currentContribution - 50.4) < 0.00001);
  assert.ok(Math.abs(result.comparisonContribution - 17.28) < 0.00001);
});

test('compensating volume uses contribution, rather than revenue', () => {
  const result = getIllustrativeComparison();
  assert.equal(result.volumeMultiplier.toFixed(2), '2.92');
  assert.equal(Math.round(result.contributionDrop * 100), 66);
});
