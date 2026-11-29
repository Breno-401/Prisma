import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateLandingROI, ROI_LIMITS } from '../src/lib/landing-roi.ts';

test('Prisma Micro reproduz o exemplo em centavos exatos',()=>{
  const r=calculateLandingROI(200,2,'micro');
  assert.equal(r.valid,true);
  assert.deepEqual([r.additionalMonthlyCents,r.subscriptionCents,r.monthlyBenefitCents,r.annualBenefitCents,r.breakEvenUnits],[40000,4990,35010,420120,25]);
  assert.equal(r.kind,'positive');
  assert.equal(r.shares.covered+r.shares.benefit+r.shares.gap,1);
});

test('trocar plano mantém a hipótese informada e desconta a assinatura correta',()=>{
  const r=calculateLandingROI(200,2,'epp');
  assert.equal(r.valid,true);
  assert.deepEqual([r.additionalMonthlyCents,r.subscriptionCents,r.monthlyBenefitCents,r.annualBenefitCents,r.breakEvenUnits],[40000,9990,30010,360120,50]);
});

test('zero e déficit não geram retorno positivo ou divisão infinita',()=>{
  const zero=calculateLandingROI(200,0,'micro');
  assert.equal(zero.valid,true);assert.equal(zero.monthlyBenefitCents,-4990);assert.equal(zero.breakEvenUnits,null);assert.equal(zero.shares.gap,1);
  const empty=calculateLandingROI(0,2,'epp');
  assert.equal(empty.monthlyBenefitCents,-9990);assert.equal(empty.kind,'negative');
  const loss=calculateLandingROI(10,2,'micro');
  assert.equal(loss.monthlyBenefitCents,-2990);assert.equal(loss.annualBenefitCents,-35880);assert.equal(loss.shares.benefit,0);
});

test('equilíbrio e contribuição em centavos mantêm precisão e arredondamento para cima',()=>{
  const flat=calculateLandingROI(499,.1,'micro');
  assert.equal(flat.monthlyBenefitCents,0);assert.equal(flat.kind,'balanced');assert.equal(flat.breakEvenUnits,499);
  const small=calculateLandingROI(1,.29,'micro');
  assert.equal(small.additionalMonthlyCents,29);assert.equal(small.breakEvenUnits,173);
  assert.equal(calculateLandingROI(1,.01,'epp').breakEvenUnits,9990);
});

test('entradas inválidas, negativas e precisão indevida não produzem resultados',()=>{
  for(const units of [null,undefined,NaN,Infinity,-1,.5,ROI_LIMITS.units+1]) assert.equal(calculateLandingROI(units,2,'micro').valid,false);
  for(const addition of [null,undefined,NaN,Infinity,-.01,.001,1e-9,ROI_LIMITS.improvement+1]) assert.equal(calculateLandingROI(200,addition,'micro').valid,false);
  assert.equal(calculateLandingROI(200,2,'unknown').valid,false);
});

test('limites mantêm valores inteiros seguros e gráfico proporcional',()=>{
  const r=calculateLandingROI(ROI_LIMITS.units,ROI_LIMITS.improvement,'micro');
  assert.equal(r.valid,true);
  for(const v of [r.additionalMonthlyCents,r.monthlyBenefitCents,r.annualBenefitCents]) assert.equal(Number.isSafeInteger(v),true);
  for(const r of [calculateLandingROI(10,2,'micro'),calculateLandingROI(200,2,'micro'),calculateLandingROI(0,0,'epp')]){
    assert.ok(Object.values(r.shares).every(v=>Number.isFinite(v)&&v>=0&&v<=1));
    assert.ok(Math.abs(Object.values(r.shares).reduce((a,b)=>a+b,0)-1)<1e-12);
  }
});
