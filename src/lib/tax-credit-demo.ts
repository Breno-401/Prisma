// Fixed fictional example for the public landing, not a fiscal engine or official rate.
export type TaxCreditScenario = 'simples' | 'regular';
export function taxCreditDemo(scenario: TaxCreditScenario, eligible: boolean) {
  const purchaseCents = 100000;
  const debitCents = 30000;
  const potentialCreditCents = 12000;
  const usedCreditCents = scenario === 'regular' && eligible ? potentialCreditCents : 0;
  const remainingCents = debitCents - usedCreditCents;
  return {scenario,purchaseCents,debitCents,potentialCreditCents,usedCreditCents,remainingCents,creditShare:usedCreditCents/debitCents,remainingShare:remainingCents/debitCents};
}
