import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerDecimal } from '../src/lib/entrada.ts';

test('reads Brazilian and dotted decimals', () => {
  assert.equal(lerDecimal('129,90'), 129.9);
  assert.equal(lerDecimal('1.299,90'), 1299.9);
  assert.equal(lerDecimal('R$ 79.90'), 79.9);
  assert.equal(lerDecimal('6,5 %', 4), 6.5);
  assert.equal(lerDecimal('15000'), 15000);
});

test('empty is null and malformed is undefined', () => {
  assert.equal(lerDecimal('  '), null);
  assert.equal(lerDecimal('12,345'), undefined);
  assert.equal(lerDecimal('-5'), undefined);
  assert.equal(lerDecimal('abc'), undefined);
});
