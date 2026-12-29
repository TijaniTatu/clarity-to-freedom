import { clamp } from './money';
import {
  essentialMonthlyCosts,
  monthlyDebtPayments,
  netWorth,
  reliableMonthlyIncome,
  runway,
} from './picture';
import {
  known,
  missing,
  missingFrom,
  type Asset,
  type Cents,
  type Debt,
  type IncomeSource,
  type MissingInput,
  type ProtectionAnswer,
  type ProtectionAnswers,
  type Result,
} from './types';

export const SCORE_POINTS = { liquidity: 25, netAssets: 12, debtLoad: 13, protection: 30 } as const;
const TOTAL_POINTS = 80;
const FULL_RUNWAY_MONTHS = 6;
const FULL_NET_WORTH_MONTHS = 36;
const DEBT_LOAD_FULL = 0.1;
const DEBT_LOAD_ZERO = 0.4;
export const MIN_PROTECTION_ANSWERS = 8;

const ANSWER_VALUE: Record<Exclude<ProtectionAnswer, 'not_applicable'>, number> = {
  yes: 1,
  unsure: 0.5,
  no: 0,
};

export type FoundationScore = {
  /** 0 to 100, rounded down. */
  score: number;
  points: Record<keyof typeof SCORE_POINTS, number>;
};

export type FoundationInput = {
  incomeSources: readonly IncomeSource[];
  essentialLinesCents: readonly Cents[];
  assets: readonly Asset[];
  debts: readonly Debt[];
  protection: ProtectionAnswers;
};

function protectionShare(answers: ProtectionAnswers): Result<number> {
  const answered = answers.flatMap(({ answer }) => (answer === null ? [] : [answer]));
  const applicable = answered.filter((answer) => answer !== 'not_applicable');
  if (answered.length < MIN_PROTECTION_ANSWERS || applicable.length === 0) {
    return missing('protectionAnswers');
  }
  const total = applicable.reduce((sum, answer) => sum + ANSWER_VALUE[answer], 0);
  return known(total / applicable.length);
}

function debtLoadShare(paymentsCents: Cents, reliableIncomeCents: Cents): number {
  if (paymentsCents === 0) return 1;
  if (reliableIncomeCents === 0) return 0;
  const load = paymentsCents / reliableIncomeCents;
  return clamp((DEBT_LOAD_ZERO - load) / (DEBT_LOAD_ZERO - DEBT_LOAD_FULL), 0, 1);
}

export function foundationScore(input: FoundationInput): Result<FoundationScore> {
  const income = reliableMonthlyIncome(input.incomeSources);
  const recorded = essentialMonthlyCosts(input.essentialLinesCents, input.debts);
  // Ratios to essential costs mean nothing when the costs are zero.
  const essentials = recorded.ok && recorded.value === 0 ? missing('essentialCosts') : recorded;
  const protection = protectionShare(input.protection);
  const assets: Result<true> = input.assets.length === 0 ? missing('assets') : known(true);
  const worth = netWorth(input.assets, input.debts);

  if (!income.ok || !essentials.ok || !protection.ok || !assets.ok || !worth.ok) {
    return missing(...missingFrom(income, essentials, assets, worth, protection));
  }

  // With assets recorded but none of them accessible, there is no runway to earn points for.
  const cushion = runway(input.assets, essentials);
  const months = cushion.ok && cushion.value.kind === 'months' ? cushion.value.months : 0;

  const points = {
    liquidity: SCORE_POINTS.liquidity * clamp(months / FULL_RUNWAY_MONTHS, 0, 1),
    netAssets:
      SCORE_POINTS.netAssets *
      clamp(worth.value / (essentials.value * FULL_NET_WORTH_MONTHS), 0, 1),
    debtLoad:
      SCORE_POINTS.debtLoad *
      debtLoadShare(monthlyDebtPayments(input.debts, 'non_mortgage'), income.value),
    protection: SCORE_POINTS.protection * protection.value,
  };
  const earned = points.liquidity + points.netAssets + points.debtLoad + points.protection;
  // The tiny allowance stops 100 becoming 99 through floating point error.
  return known({ score: Math.floor((earned / TOTAL_POINTS) * 100 + 1e-9), points });
}

export type SetupProgress = { done: number; total: number; missing: MissingInput[] };

/** Shown until there is enough for a score. It never adds points to the score. */
export function setupProgress(input: FoundationInput): SetupProgress {
  const steps: [MissingInput, boolean][] = [
    ['income', input.incomeSources.some((source) => source.active)],
    ['essentialCosts', input.essentialLinesCents.some((line) => line > 0)],
    ['assets', input.assets.length > 0],
    ['protectionAnswers', protectionShare(input.protection).ok],
  ];
  return {
    done: steps.filter(([, complete]) => complete).length,
    total: steps.length,
    missing: steps.flatMap(([input_, complete]) => (complete ? [] : [input_])),
  };
}
