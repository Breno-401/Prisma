import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gerarCsv } from '../src/lib/csv.ts';

test('builds Excel-friendly Brazilian CSV', () => {
  const csv = gerarCsv(
    [{ titulo: 'Produto', valor: (p) => p.nome }, { titulo: 'Preço (R$)', valor: (p) => p.preco }, { titulo: 'Obs', valor: (p) => p.obs }],
    [{ nome: 'Cabo; USB-C', preco: 1299.9, obs: null }, { nome: 'Fone "pro"', preco: 79.5, obs: 'ok' }],
  );
  assert.equal(csv, 'Produto;Preço (R$);Obs\r\n"Cabo; USB-C";1299,9;\r\n"Fone ""pro""";79,5;ok');
});
