import { assertPositiveCents, rateFromBps, roundCents, sumCents } from './money';
import { annualIncomeInFreedom, assetTotal } from './picture';
import {
  known,
  missing,
  missingFrom,
  type Asset,
  type Assumptions,
  type BasisPoints,
  type Cents,
  type IncomeSource,
  type Result,
  type YearMonth,
} from './types';

/** Below this the monthly rate is treated as zero, to avoid dividing by almost nothing. */
const ZERO_RATE = 1e-12;

/** Growth after inflation, so that every projection is in today's money. */
export function realAnnualGrowth(nominalBps: BasisPoints, inflationBps: BasisPoints): number {
  const nominal = 1 + rateFromBps(nominalBps);
  const inflation = 1 + rateFromBps(inflationBps);
  if (nominal <= 0 || inflation <= 0) throw new RangeError('Rates must be above -100%');
  return nominal / inflation - 1;
}

export function realMonthlyRate(nominalBps: BasisPoints, inflationBps: BasisPoints): number {
  return Math.pow(1 + realAnnualGrowth(nominalBps, inflationBps), 1 / 12) - 1;
}

/**
 * Capital needed for the life she wants. Income from investments is not subtracted:
 * that money already counts as capital, so subtracting it would count it twice.
 */
export function freedomNumber(
  annualCostsCents: readonly Cents[],
  sources: readonly IncomeSource[],
  withdrawalRateBps: BasisPoints,
): Result<Cents> {
  if (annualCostsCents.length === 0) return missing('freedomCosts');
  if (withdrawalRateBps <= 0) throw new RangeError('Withdrawal rate must be above zero');
  annualCostsCents.forEach((cost) => assertPositiveCents(cost, 'Freedom cost'));
  const need = Math.max(0, sumCents(annualCostsCents) - annualIncomeInFreedom(sources));
  return known(roundCents(need / rateFromBps(withdrawalRateBps)));
}

export type Growth = {
  startCents: Cents;
  monthlyContributionCents: Cents;
  months: number;
  monthlyRate: number;
};

function checkMonths(months: number): void {
  if (!Number.isInteger(months) || months < 0) throw new RangeError('Months must be 0 or more');
}

function unroundedProjection(growth: Growth): number {
  const { startCents, monthlyContributionCents, months, monthlyRate } = growth;
  checkMonths(months);
  if (Math.abs(monthlyRate) < ZERO_RATE) return startCents + monthlyContributionCents * months;
  const factor = Math.pow(1 + monthlyRate, months);
  return startCents * factor + (monthlyContributionCents * (factor - 1)) / monthlyRate;
}

/** Contributions are made at month end and assumed to rise with inflation. */
export function projectedPortfolio(growth: Growth): Cents {
  return roundCents(unroundedProjection(growth));
}

/** `null` when there is no time left to spread the investment over. */
export function requiredMonthlyInvestment(
  targetCents: Cents,
  growth: Omit<Growth, 'monthlyContributionCents'>,
): Cents | null {
  const { startCents, months, monthlyRate } = growth;
  checkMonths(months);
  const grown = unroundedProjection({ ...growth, monthlyContributionCents: 0 });
  if (targetCents <= grown) return 0;
  if (months === 0) return null;
  if (Math.abs(monthlyRate) < ZERO_RATE) return roundCents((targetCents - startCents) / months);
  const factor = Math.pow(1 + monthlyRate, months);
  return roundCents(((targetCents - grown) * monthlyRate) / (factor - 1));
}

/** Whole years, because the app stores a birth year rather than a full date of birth. */
export function monthsUntilFreedom(
  birthYear: number | null,
  freedomAge: number | null,
  today: YearMonth,
): Result<number> {
  if (birthYear === null || freedomAge === null) {
    return missing(
      ...(birthYear === null ? (['birthYear'] as const) : []),
      ...(freedomAge === null ? (['freedomAge'] as const) : []),
    );
  }
  return known(Math.max(0, (birthYear + freedomAge - today.year) * 12));
}

export type FreedomPlan = {
  /** `funded`: nothing more is needed. `age_reached`: the date has arrived but there is a gap. */
  status: 'funded' | 'on_the_way' | 'age_reached';
  freedomNumberCents: Cents;
  monthsRemaining: number;
  investedTodayCents: Cents;
  /** Share covered by what she has today. 1 means 100%. */
  progressToday: number;
  projectedCents: Cents;
  /** Share covered by the projection. Never label this as progress today. */
  projectedShare: number;
  projectedGapCents: Cents;
  currentMonthlyCents: Cents;
  requiredMonthlyCents: Cents | null;
  assumptions: Assumptions;
};

export type FreedomInput = {
  annualCostsCents: readonly Cents[];
  incomeSources: readonly IncomeSource[];
  assets: readonly Asset[];
  birthYear: number | null;
  freedomAge: number | null;
  today: YearMonth;
  assumptions: Assumptions;
};

export function freedomPlan(input: FreedomInput): Result<FreedomPlan> {
  const { assumptions } = input;
  const target = freedomNumber(
    input.annualCostsCents,
    input.incomeSources,
    assumptions.withdrawalRateBps,
  );
  const months = monthsUntilFreedom(input.birthYear, input.freedomAge, input.today);
  const longTerm = input.assets.filter((asset) => asset.role === 'long_term');
  const invested: Result<Cents> =
    longTerm.length === 0 ? missing('longTermAssets') : known(assetTotal(longTerm));

  if (!target.ok || !months.ok || !invested.ok) {
    return missing(...missingFrom(target, months, invested));
  }

  const currentMonthlyCents = sumCents(longTerm.map((asset) => asset.monthlyContributionCents));
  const growth = {
    startCents: invested.value,
    months: months.value,
    monthlyRate: realMonthlyRate(assumptions.nominalGrowthBps, assumptions.inflationBps),
  };
  const projectedCents = projectedPortfolio({
    ...growth,
    monthlyContributionCents: currentMonthlyCents,
  });
  const shareOf = (cents: Cents) => (target.value === 0 ? 1 : cents / target.value);
  const status =
    invested.value >= target.value ? 'funded' : months.value === 0 ? 'age_reached' : 'on_the_way';

  return known({
    status,
    freedomNumberCents: target.value,
    monthsRemaining: months.value,
    investedTodayCents: invested.value,
    progressToday: shareOf(invested.value),
    projectedCents,
    projectedShare: shareOf(projectedCents),
    projectedGapCents: Math.max(0, target.value - projectedCents),
    currentMonthlyCents,
    requiredMonthlyCents: requiredMonthlyInvestment(target.value, growth),
    assumptions,
  });
}
