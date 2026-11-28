// Fixed, explicitly illustrative example supplied in the product brief.
// This is not a pricing engine, market quotation, or demand forecast.
export const pricingExample = {
  product: 'Blusa feminina',
  acquisitionCost: 60,
  variableRate: 0.08,
  currentPrice: 120,
  comparisonPrice: 84,
} as const;

export function getIllustrativeComparison() {
  const { acquisitionCost, variableRate, currentPrice, comparisonPrice } = pricingExample;
  const currentContribution = currentPrice * (1 - variableRate) - acquisitionCost;
  const comparisonContribution = comparisonPrice * (1 - variableRate) - acquisitionCost;
  return {
    currentContribution,
    comparisonContribution,
    contributionDrop: 1 - comparisonContribution / currentContribution,
    volumeMultiplier: currentContribution / comparisonContribution,
  };
}
