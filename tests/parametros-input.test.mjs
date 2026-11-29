import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatarParametro } from '../src/app/plataforma/(painel)/precificacao/formatar-parametro.ts';
import { lerDecimal } from '../src/lib/entrada.ts';

test('untouched monetary parameter defaults round-trip through the real decimal parser', () => {
  assert.equal(formatarParametro(18000), '18.000,00');
  assert.equal(formatarParametro(120000), '120.000,00');
  for (const valor of [0, 18000, 120000, 1000, 18.5, 1234567.89]) {
    assert.equal(lerDecimal(formatarParametro(valor)), valor);
  }
});

test('percentage precision and absent parameters retain the input contract', () => {
  for (const valor of [0, 6.5, 20, 9.2525, 99.9999]) {
    assert.equal(lerDecimal(formatarParametro(valor, 4), 4), valor);
  }
  assert.equal(formatarParametro(null), '');
  assert.equal(lerDecimal(formatarParametro(null)), null);
});
