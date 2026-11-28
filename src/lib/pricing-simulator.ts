import { pricingExample } from './pricing-example.ts';

export type PricingInputs = {
  currentPrice: number;
  comparisonPrice: number;
  acquisitionCost: number;
  comparisonCost?: number;
  variableRate: number;
  monthlyUnits: number;
};

export const defaultPricingInputs: PricingInputs = { ...pricingExample, monthlyUnits: 100 };

export function comparePrices(input: PricingInputs) {
  const amounts = [input.currentPrice, input.comparisonPrice, input.acquisitionCost, input.comparisonCost ?? input.acquisitionCost, input.monthlyUnits];
  if (amounts.some(value => !Number.isFinite(value) || value < 0 || value > 1_000_000)
    || !Number.isInteger(input.monthlyUnits) || !Number.isFinite(input.variableRate)
    || input.variableRate < 0 || input.variableRate > 1) return { valid: false } as const;

  const scenario = (price: number, cost: number) => {
    const fees = price * input.variableRate;
    const raw = price - cost - fees;
    const contribution = Math.abs(raw) < 1e-9 ? 0 : raw;
    return { price, cost, fees, contribution, monthly: contribution * input.monthlyUnits };
  };
  const current = scenario(input.currentPrice, input.acquisitionCost);
  const comparison = scenario(input.comparisonPrice, input.comparisonCost ?? input.acquisitionCost);
  const unitDifference = current.contribution - comparison.contribution;
  const kind = comparison.contribution < 0 ? 'loss'
    : comparison.contribution === 0 ? 'zero'
    : current.contribution <= 0 ? 'baseline-loss'
    : Math.abs(unitDifference) < 1e-9 ? 'unchanged'
    : unitDifference > 0 ? 'reduced' : 'improved';
  // Full precision first, then round units upward. Never divide by zero/loss.
  const candidate = current.monthly > 0 && comparison.contribution > 0
    ? Math.ceil(current.monthly / comparison.contribution - 1e-9) : null;
  const requiredUnits = candidate !== null && Number.isSafeInteger(candidate) ? candidate : null;
  return {
    valid: true, current, comparison, kind, unitDifference,
    monthlyDifference: current.monthly - comparison.monthly,
    annualDifference: (current.monthly - comparison.monthly) * 12,
    priceDifference: current.price - comparison.price,
    contributionDrop: current.contribution > 0 ? unitDifference / current.contribution : null,
    requiredUnits,
    additionalUnits: requiredUnits === null ? null : Math.max(0, requiredUnits - input.monthlyUnits),
  } as const;
}

export function promotionalPrice(price: number, discount: number) {
  return Number.isFinite(price) && price >= 0 && Number.isFinite(discount) && discount >= 0 && discount <= 100 ? Math.round((price * (1 - discount / 100) + Number.EPSILON) * 100) / 100 : NaN;
}
