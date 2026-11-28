// Fixed hypothetical examples for the institutional landing; not a tax engine.
export type TaxScenario = 'simples' | 'regular';

export function compareSuppliers(regime: TaxScenario, assumeEligible: boolean) {
  const useCredits = regime === 'regular' && assumeEligible;
  const suppliers = [
    { id: 'A', purchase: 1000, potentialCredit: 30 },
    { id: 'B', purchase: 1050, potentialCredit: 100 },
  ].map(supplier => {
    const consideredCredit = useCredits ? supplier.potentialCredit : 0;
    return { ...supplier, consideredCredit, netCost: supplier.purchase - consideredCredit };
  });
  return { suppliers, preferred: suppliers[0].netCost <= suppliers[1].netCost ? 'A' : 'B', difference: Math.abs(suppliers[0].netCost - suppliers[1].netCost), useCredits };
}

export function investedCapital(quantity: number, cost: number) {
  return Number.isSafeInteger(quantity) && quantity >= 0 && quantity <= 1000000 && Number.isFinite(cost) && cost >= 0 && cost <= 1000000 ? quantity * cost : null;
}
