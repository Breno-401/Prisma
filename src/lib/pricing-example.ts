// Fixed, explicitly illustrative example supplied in the product brief.
// This is not a pricing engine, market quotation, or demand forecast.
export const pricingExample = {
  product: 'Whey Protein 900g',
  acquisitionCost: 80,
  variableRate: 0.08,
  currentPrice: 129.9,
  comparisonPrice: 99.9,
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
