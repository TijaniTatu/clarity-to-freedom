/** The reference tests from SPEC.md. Do not change an expected value without the client. */
import {
  foundationScore,
  freedomNumber,
  payoffPlan,
  projectedPortfolio,
  realMonthlyRate,
  requiredMonthlyInvestment,
  runway,
  known,
} from '..';
import { answers, asset, debt, income, kes } from './builders';

/** Spec tolerance for projections and interest totals. */
const withinOneShilling = (actual: number, expectedShillings: number) =>
  expect(Math.abs(actual - kes(expectedShillings))).toBeLessThanOrEqual(kes(1));

const growth = {
  startCents: kes(3_000_000),
  months: 240,
  monthlyRate: realMonthlyRate(1000, 600),
};
const TARGET = kes(37_500_000);

describe('reference values', () => {
  test('freedom number', () => {
    const pension = income({ monthlyAmountCents: kes(25_000), continuesAfterFreedom: true });
    expect(freedomNumber([kes(1_800_000)], [pension], 400)).toEqual(known(TARGET));
  });

  test('projection and projected share', () => {
    const projected = projectedPortfolio({ ...growth, monthlyContributionCents: kes(40_000) });
    withinOneShilling(projected, 20_495_186);
    expect((projected / TARGET) * 100).toBeCloseTo(54.65, 2);
  });

  test('required monthly investment', () => {
    withinOneShilling(requiredMonthlyInvestment(TARGET, growth)!, 87_894);
  });

  test('runway', () => {
    expect(runway([asset({ valueCents: kes(600_000) })], known(kes(150_000)))).toEqual(
      known({ kind: 'months', months: 4 }),
    );
  });

  test('foundation score', () => {
    // Essentials of 150,000 = 120,000 of costs + the 30,000 debt payment.
    // Net worth of 2,700,000 = 600,000 + 3,000,000 - 900,000.
    const result = foundationScore({
      incomeSources: [income({ monthlyAmountCents: kes(250_000) })],
      essentialLinesCents: [kes(120_000)],
      assets: [
        asset({ valueCents: kes(600_000) }),
        asset({ role: 'long_term', valueCents: kes(3_000_000) }),
      ],
      debts: [debt({ balanceCents: kes(900_000), monthlyPaymentCents: kes(30_000) })],
      protection: answers('yes', 'yes', 'yes', 'yes', 'yes', 'yes', 'unsure', 'unsure', 'no', 'no'),
    });
    expect(result).toMatchObject({ ok: true, value: { score: 69 } });
  });

  test('single debt', () => {
    const plan = payoffPlan(
      [
        debt({
          balanceCents: kes(900_000),
          annualRateBps: 1600,
          monthlyPaymentCents: kes(30_000),
        }),
      ],
      'avalanche',
    );
    expect(plan).toMatchObject({ kind: 'clears', months: 39 });
    if (plan.kind === 'clears') withinOneShilling(plan.interestCents, 257_052);
  });

  test.each([
    ['avalanche', 20, 98_869],
    ['snowball', 21, 108_602],
  ] as const)('%s', (strategy, months, interest) => {
    const plan = payoffPlan(
      [
        debt({
          id: 'small',
          balanceCents: kes(100_000),
          annualRateBps: 1200,
          monthlyPaymentCents: kes(5_000),
        }),
        debt({
          id: 'costly',
          balanceCents: kes(400_000),
          annualRateBps: 2400,
          monthlyPaymentCents: kes(15_000),
        }),
      ],
      strategy,
      kes(10_000),
    );
    expect(plan).toMatchObject({ kind: 'clears', months });
    if (plan.kind === 'clears') withinOneShilling(plan.interestCents, interest);
  });
});
