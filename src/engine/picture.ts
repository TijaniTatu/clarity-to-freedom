import { assertPositiveCents, roundCents, sumCents } from './money';
import {
  known,
  missing,
  missingFrom,
  type Asset,
  type AssetRole,
  type Cents,
  type Debt,
  type IncomeSource,
  type Result,
} from './types';

const LIKELY_INCOME_WEIGHT = 0.7;

export function assetTotal(assets: readonly Asset[], role?: AssetRole): Cents {
  const counted = role ? assets.filter((asset) => asset.role === role) : assets;
  return sumCents(counted.map((asset) => asset.valueCents));
}

export function netWorth(assets: readonly Asset[], debts: readonly Debt[]): Result<Cents> {
  if (assets.length === 0 && debts.length === 0) return missing('assets');
  return known(assetTotal(assets) - sumCents(debts.map((debt) => debt.balanceCents)));
}

export function plannedMonthlyIncome(sources: readonly IncomeSource[]): Result<Cents> {
  const active = sources.filter((source) => source.active);
  if (active.length === 0) return missing('income');
  return known(sumCents(active.map((source) => source.monthlyAmountCents)));
}

/** Guaranteed income plus 70% of likely income. Variable income is left out. */
export function reliableMonthlyIncome(sources: readonly IncomeSource[]): Result<Cents> {
  const active = sources.filter((source) => source.active);
  if (active.length === 0) return missing('income');
  const totalFor = (reliability: IncomeSource['reliability']) =>
    sumCents(active.filter((s) => s.reliability === reliability).map((s) => s.monthlyAmountCents));
  return known(roundCents(totalFor('guaranteed') + totalFor('likely') * LIKELY_INCOME_WEIGHT));
}

/** Income such as a pension that is guaranteed and carries on after the freedom age. */
export function annualIncomeInFreedom(sources: readonly IncomeSource[]): Cents {
  const continuing = sources.filter(
    (s) => s.active && s.continuesAfterFreedom && s.reliability === 'guaranteed',
  );
  return sumCents(continuing.map((s) => s.monthlyAmountCents)) * 12;
}

/** Debts with nothing left to pay no longer cost anything each month. */
export function monthlyDebtPayments(
  debts: readonly Debt[],
  include: 'all' | 'non_mortgage' = 'all',
): Cents {
  const counted = debts.filter(
    (debt) => debt.balanceCents > 0 && (include === 'all' || debt.kind !== 'mortgage'),
  );
  return sumCents(counted.map((debt) => debt.monthlyPaymentCents));
}

/**
 * `essentialLinesCents` are the plan lines marked essential, without debt payments.
 * Debts are added here so that a payment is only ever recorded on the debt itself.
 */
export function essentialMonthlyCosts(
  essentialLinesCents: readonly Cents[],
  debts: readonly Debt[],
): Result<Cents> {
  if (essentialLinesCents.length === 0) return missing('essentialCosts');
  essentialLinesCents.forEach((line) => assertPositiveCents(line, 'Essential cost'));
  return known(sumCents(essentialLinesCents) + monthlyDebtPayments(debts));
}

export type Runway = { kind: 'months'; months: number } | { kind: 'no_essential_costs' };

export function runway(assets: readonly Asset[], essentials: Result<Cents>): Result<Runway> {
  const accessible = assets.filter((asset) => asset.role === 'accessible');
  if (accessible.length === 0) return missing('accessibleAssets', ...missingFrom(essentials));
  if (!essentials.ok) return essentials;
  if (essentials.value === 0) return known({ kind: 'no_essential_costs' });
  return known({ kind: 'months', months: assetTotal(accessible) / essentials.value });
}

export type EmergencyFund = { targetCents: Cents; savedCents: Cents; shortfallCents: Cents };

export function emergencyFund(
  assets: readonly Asset[],
  essentials: Result<Cents>,
  months: number,
): Result<EmergencyFund> {
  const accessible = assets.filter((asset) => asset.role === 'accessible');
  if (accessible.length === 0) return missing('accessibleAssets', ...missingFrom(essentials));
  if (!essentials.ok) return essentials;
  const targetCents = roundCents(essentials.value * months);
  const savedCents = assetTotal(accessible);
  return known({ targetCents, savedCents, shortfallCents: Math.max(0, targetCents - savedCents) });
}
