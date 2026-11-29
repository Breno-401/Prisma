import {test} from 'node:test';
import assert from 'node:assert/strict';
import {taxCreditDemo} from '../src/lib/tax-credit-demo.ts';

test('Simples tradicional não considera créditos próprios, mesmo com hipótese marcada',()=>{
  for(const eligible of [true,false]){const result=taxCreditDemo('simples',eligible);assert.equal(result.usedCreditCents,0);assert.equal(result.remainingCents,30000);}
});
test('cenário híbrido depende da hipótese explícita de elegibilidade',()=>{
  const pending=taxCreditDemo('regular',false);assert.equal(pending.usedCreditCents,0);assert.equal(pending.remainingCents,30000);
  const eligible=taxCreditDemo('regular',true);assert.deepEqual([eligible.purchaseCents,eligible.debitCents,eligible.usedCreditCents,eligible.remainingCents],[100000,30000,12000,18000]);
  assert.equal(eligible.creditShare,.4);assert.equal(eligible.remainingShare,.6);
});
test('crédito é um valor hipotético independente de alíquota oficial sobre a compra',()=>{
  const result=taxCreditDemo('regular',true);assert.equal(result.usedCreditCents+result.remainingCents,result.debitCents);assert.ok(result.usedCreditCents<=result.debitCents);assert.equal(result.potentialCreditCents,12000);
});
