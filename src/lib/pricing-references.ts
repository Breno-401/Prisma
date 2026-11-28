// Deterministic landing examples only. No classification, legal rates or tax engine.
export function pricingReferences(cost: number, expenses: number, salesTax: number, desiredMargin: number, currentPrice: number) {
  if ([cost, currentPrice].some(n => !Number.isFinite(n) || n < 0 || n > 1_000_000)
    || [expenses, salesTax, desiredMargin].some(n => !Number.isFinite(n) || n < 0 || n > 1)
    || expenses + salesTax >= 1) return { valid: false } as const;
  const retained = 1 - expenses - salesTax;
  const contribution = currentPrice * retained - cost;
  return {
    valid: true,
    minimum: cost / retained,
    target: retained > desiredMargin ? cost / (retained - desiredMargin) : null,
    contribution,
    currentMargin: currentPrice > 0 ? contribution / currentPrice : null,
  } as const;
}

export const invoiceExample = { quantity: 10, purchase: 800, freight: 40, discount: 20, expenses: 0.08, salesTax: 0, margin: 0.3, currentPrice: 129.9 } as const;
export const invoiceUnitCost = (invoiceExample.purchase + invoiceExample.freight - invoiceExample.discount) / invoiceExample.quantity;
