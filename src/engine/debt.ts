import { assertPositiveCents, rateFromBps, roundCents, sumCents } from './money';
import type { Cents, Debt } from './types';

export type PayoffStrategy = 'avalanche' | 'snowball';

export type PayoffPlan =
  | { kind: 'clears'; months: number; interestCents: Cents; order: string[] }
  | { kind: 'does_not_clear' };

/** 100 years. Anything longer is not a plan. */
const MAX_MONTHS = 1200;

export function monthlyInterest(balanceCents: Cents, annualRateBps: number): Cents {
  return roundCents((balanceCents * rateFromBps(annualRateBps)) / 12);
}

/** Debts whose payment does not reduce the balance. Give these no payoff date. */
export function debtsNotReducing(debts: readonly Debt[]): string[] {
  return debts
    .filter((debt) => debt.balanceCents > 0)
    .filter(
      (debt) => debt.monthlyPaymentCents <= monthlyInterest(debt.balanceCents, debt.annualRateBps),
    )
    .map((debt) => debt.id);
}

function pickTarget(open: Debt[], strategy: PayoffStrategy): Debt | undefined {
  const byRate = (a: Debt, b: Debt) => b.annualRateBps - a.annualRateBps;
  const byBalance = (a: Debt, b: Debt) => a.balanceCents - b.balanceCents;
  const order = strategy === 'avalanche' ? [byRate, byBalance] : [byBalance, byRate];
  return [...open].sort((a, b) => order[0]!(a, b) || order[1]!(a, b))[0];
}

/**
 * Month by month: add interest, pay every regular payment, then put everything left over
 * toward the target debt. A cleared debt's payment stays in the budget for the others.
 */
export function payoffPlan(
  debts: readonly Debt[],
  strategy: PayoffStrategy,
  extraMonthlyCents: Cents = 0,
): PayoffPlan {
  assertPositiveCents(extraMonthlyCents, 'Extra payment');
  debts.forEach((debt) => {
    assertPositiveCents(debt.balanceCents, 'Debt balance');
    assertPositiveCents(debt.monthlyPaymentCents, 'Debt payment');
    if (debt.annualRateBps < 0) throw new RangeError('Debt rate cannot be negative');
  });

  const working = debts.filter((debt) => debt.balanceCents > 0).map((debt) => ({ ...debt }));
  const budget = sumCents(working.map((debt) => debt.monthlyPaymentCents)) + extraMonthlyCents;
  const order: string[] = [];
  let interestCents = 0;

  for (let month = 0; month <= MAX_MONTHS; month += 1) {
    if (working.every((debt) => debt.balanceCents === 0)) {
      return { kind: 'clears', months: month, interestCents, order };
    }

    for (const debt of working) {
      const interest = monthlyInterest(debt.balanceCents, debt.annualRateBps);
      debt.balanceCents += interest;
      interestCents += interest;
    }
    // A balance this large only happens when the debt is running away.
    if (working.some((debt) => debt.balanceCents > Number.MAX_SAFE_INTEGER / 1000)) break;

    let available = budget;
    const pay = (debt: Debt, amount: Cents) => {
      const paid = Math.min(debt.balanceCents, amount);
      debt.balanceCents -= paid;
      available -= paid;
      if (paid > 0 && debt.balanceCents === 0) order.push(debt.id);
    };

    for (const debt of working) pay(debt, debt.monthlyPaymentCents);
    while (available > 0) {
      const target = pickTarget(
        working.filter((debt) => debt.balanceCents > 0),
        strategy,
      );
      if (!target) break;
      pay(target, available);
    }
  }

  return { kind: 'does_not_clear' };
}

export type StrategyComparison = {
  avalanche: PayoffPlan;
  snowball: PayoffPlan;
  /** Interest avoided by avalanche. `null` unless both plans clear the debts. */
  avalancheSavesCents: Cents | null;
};

export function comparePayoffs(debts: readonly Debt[], extraCents: Cents = 0): StrategyComparison {
  const avalanche = payoffPlan(debts, 'avalanche', extraCents);
  const snowball = payoffPlan(debts, 'snowball', extraCents);
  const bothClear = avalanche.kind === 'clears' && snowball.kind === 'clears';
  return {
    avalanche,
    snowball,
    avalancheSavesCents: bothClear ? snowball.interestCents - avalanche.interestCents : null,
  };
}
