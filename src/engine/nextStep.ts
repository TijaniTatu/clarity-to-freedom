import { debtsNotReducing } from './debt';
import { freedomPlan, type FreedomInput } from './freedom';
import {
  emergencyFund,
  essentialMonthlyCosts,
  monthlyDebtPayments,
  reliableMonthlyIncome,
  runway,
} from './picture';
import {
  missingFrom,
  type Cents,
  type Debt,
  type MissingInput,
  type ProtectionAnswers,
} from './types';

const DEBT_LOAD_LIMIT = 0.2;

export type NextStep =
  | { kind: 'add_basics'; missing: MissingInput[] }
  | { kind: 'debt_not_reducing'; debtIds: string[] }
  | { kind: 'runway_under_one_month'; months: number }
  | { kind: 'debt_payments_high'; shareOfIncome: number | null }
  | { kind: 'build_emergency_fund'; shortfallCents: Cents }
  | { kind: 'review_protection'; questionKey: string }
  | { kind: 'invest_more'; currentCents: Cents; requiredCents: Cents | null }
  | { kind: 'complete_picture'; missing: MissingInput[] }
  | { kind: 'on_track' };

export type NextStepInput = FreedomInput & {
  essentialLinesCents: readonly Cents[];
  debts: readonly Debt[];
  protection: ProtectionAnswers;
};

/** Returns the first rule that applies. The order is the advice, so keep it deliberate. */
export function nextStep(input: NextStepInput): NextStep {
  const income = reliableMonthlyIncome(input.incomeSources);
  const essentials = essentialMonthlyCosts(input.essentialLinesCents, input.debts);
  if (!income.ok || !essentials.ok) {
    return { kind: 'add_basics', missing: missingFrom(income, essentials) };
  }

  const stuck = debtsNotReducing(input.debts);
  if (stuck.length > 0) return { kind: 'debt_not_reducing', debtIds: stuck };

  const cushion = runway(input.assets, essentials);
  if (cushion.ok && cushion.value.kind === 'months' && cushion.value.months < 1) {
    return { kind: 'runway_under_one_month', months: cushion.value.months };
  }

  const payments = monthlyDebtPayments(input.debts, 'non_mortgage');
  if (payments > income.value * DEBT_LOAD_LIMIT) {
    return {
      kind: 'debt_payments_high',
      shareOfIncome: income.value === 0 ? null : payments / income.value,
    };
  }

  const fund = emergencyFund(input.assets, essentials, input.assumptions.emergencyFundMonths);
  if (fund.ok && fund.value.shortfallCents > 0) {
    return { kind: 'build_emergency_fund', shortfallCents: fund.value.shortfallCents };
  }

  const gap =
    input.protection.find(({ answer }) => answer === 'no') ??
    input.protection.find(({ answer }) => answer === 'unsure');
  if (gap) return { kind: 'review_protection', questionKey: gap.key };

  const plan = freedomPlan(input);
  if (plan.ok && plan.value.status !== 'funded') {
    const { requiredMonthlyCents, currentMonthlyCents } = plan.value;
    if (requiredMonthlyCents === null || currentMonthlyCents < requiredMonthlyCents) {
      return {
        kind: 'invest_more',
        currentCents: currentMonthlyCents,
        requiredCents: requiredMonthlyCents,
      };
    }
  }

  // Never say "on track" about something she has not told us.
  const unknown = missingFrom(cushion, fund, plan);
  if (input.protection.some(({ answer }) => answer === null) || input.protection.length === 0) {
    unknown.push('protectionAnswers');
  }
  if (unknown.length > 0) return { kind: 'complete_picture', missing: unknown };
  return { kind: 'on_track' };
}
