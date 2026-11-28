import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getIllustrativeComparison } from '../src/lib/pricing-example.ts';

test('the supplied example deducts sales expenses from each selling price', () => {
  const result = getIllustrativeComparison();
  assert.ok(Math.abs(result.currentContribution - 39.508) < 0.00001);
  assert.ok(Math.abs(result.comparisonContribution - 11.908) < 0.00001);
});

test('compensating volume uses contribution, rather than revenue', () => {
  const result = getIllustrativeComparison();
  assert.equal(result.volumeMultiplier.toFixed(2), '3.32');
  assert.equal(Math.round(result.contributionDrop * 100), 70);
});
