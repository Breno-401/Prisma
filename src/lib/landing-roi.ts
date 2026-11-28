// Hypothetical public-landing projection. This is not an internal pricing/tax engine.
export const ROI_LIMITS = { units: 1_000_000, improvement: 10_000 } as const;
export const landingROIPlans = [
  { id: 'essential', name: 'Prisma Essencial', monthlyCents: 4990 },
  { id: 'intelligence', name: 'Prisma Intelligence', monthlyCents: 9990 },
] as const;
export type LandingROIPlan = typeof landingROIPlans[number]['id'];
export const validROIUnits = (value: number) => Number.isSafeInteger(value) && value >= 0 && value <= ROI_LIMITS.units;
export const validROIImprovement = (value: number) => Number.isFinite(value) && value >= 0 && value <= ROI_LIMITS.improvement && Number(value.toFixed(2)) === value;

export function calculateLandingROI(units: number, improvement: number, planId: LandingROIPlan) {
  const plan = landingROIPlans.find(item => item.id === planId);
  if (!plan || !validROIUnits(units) || !validROIImprovement(improvement)) return { valid: false as const };

  const improvementCents = Math.round(improvement * 100);
  const subscriptionCents = plan.monthlyCents;
  const additionalMonthlyCents = units * improvementCents;
  const monthlyBenefitCents = additionalMonthlyCents - subscriptionCents;
  const annualBenefitCents = monthlyBenefitCents * 12;
  const breakEvenUnits = improvementCents > 0 ? Math.ceil(subscriptionCents / improvementCents) : null;
  const basis = Math.max(subscriptionCents, additionalMonthlyCents);
  return {
    valid: true as const, improvementCents, subscriptionCents, additionalMonthlyCents,
    monthlyBenefitCents, annualBenefitCents, breakEvenUnits,
    kind: monthlyBenefitCents > 0 ? 'positive' as const : monthlyBenefitCents < 0 ? 'negative' as const : 'balanced' as const,
    shares: {
      covered: Math.min(subscriptionCents, additionalMonthlyCents) / basis,
      benefit: Math.max(0, monthlyBenefitCents) / basis,
      gap: Math.max(0, -monthlyBenefitCents) / basis,
    },
  };
}
