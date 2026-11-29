import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pricingReferences, invoiceExample, invoiceUnitCost } from '../src/lib/pricing-references.ts';

test('nota ilustrativa distribui frete e desconto e mantém precisão', () => {
  assert.equal(invoiceUnitCost,82);
  const r=pricingReferences(invoiceUnitCost,invoiceExample.expenses,0,0.3,129.9);
  assert.equal(r.valid,true);
  assert.ok(Math.abs(r.minimum-82/0.92)<1e-10);
  assert.ok(Math.abs(r.target-82/0.62)<1e-10);
  assert.ok(Math.abs(r.contribution-37.508)<1e-10);
});
test('alvo entrega a margem informada e o mínimo cobre os custos modelados', () => {
  const r=pricingReferences(80,0.08,0.05,0.25,129.9);
  assert.ok(Math.abs(r.minimum*(1-0.08-0.05)-80)<1e-10);
  assert.ok(Math.abs((r.target*(1-0.08-0.05)-80)/r.target-0.25)<1e-10);
});
test('entradas inválidas e margens inviáveis não produzem infinito', () => {
  assert.equal(pricingReferences(80,0.5,0.5,0.3,100).valid,false);
  assert.equal(pricingReferences(NaN,0.08,0,0.3,100).valid,false);
  assert.equal(pricingReferences(80,0.08,0,0.95,100).target,null);
  assert.equal(pricingReferences(0,0,0,0,0).currentMargin,null);
});

test('mudança de custo no Monitor mantém o preço e reduz a contribuição em R$ 600 a cada 100 vendas',()=>{
  const previous=pricingReferences(80,.08,0,.3,129.9);
  const updated=pricingReferences(86,.08,0,.3,129.9);
  assert.equal(previous.valid,true);assert.equal(updated.valid,true);
  assert.equal(previous.contribution-updated.contribution,6);
  assert.equal((previous.contribution-updated.contribution)*100,600);
  assert.equal(Number(updated.target.toFixed(2)),138.71);
  assert.equal((86-80)/80*100,7.5);
});
