import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cnpjValido, formatarCnpj, normalizarCnpj } from '../src/lib/cnpj.ts';

test('accepts numeric and alphanumeric CNPJs with valid check digits', () => {
  assert.equal(cnpjValido('11.222.333/0001-81'), true);
  assert.equal(cnpjValido('12.ABC.345/01DE-35'), true);
  assert.equal(cnpjValido('12abc34501de35'), true);
});

test('rejects wrong check digits, repeated characters and malformed input', () => {
  assert.equal(cnpjValido('11.222.333/0001-82'), false);
  assert.equal(cnpjValido('12.ABC.345/01DE-36'), false);
  assert.equal(cnpjValido('00.000.000/0000-00'), false);
  assert.equal(cnpjValido('12.ABC.345/01DE-3A'), false);
  assert.equal(cnpjValido('1122233300018'), false);
});

test('normalizes and formats CNPJs', () => {
  assert.equal(normalizarCnpj('12.abc.345/01de-35'), '12ABC34501DE35');
  assert.equal(formatarCnpj('11222333000181'), '11.222.333/0001-81');
});
