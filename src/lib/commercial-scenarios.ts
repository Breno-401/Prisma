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

export function supplementComparison() {
  return [
    { name: 'Produto A', price: 90, weight: 600, servingSize: 30, proteinPerServing: 18, acquisition: 55 },
    { name: 'Produto B', price: 120, weight: 900, servingSize: 30, proteinPerServing: 24, acquisition: 78 },
  ].map(product => {
    const servings = product.weight / product.servingSize;
    const totalProtein = servings * product.proteinPerServing;
    const contribution = product.price * 0.92 - product.acquisition;
    return { ...product, servings, totalProtein, pricePerServing: product.price / servings, pricePerProteinGram: product.price / totalProtein, contribution, contributionRate: contribution / product.price };
  });
}
