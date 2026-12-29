import {
  DEFAULT_ASSUMPTIONS,
  type Asset,
  type Debt,
  type IncomeSource,
  type NextStepInput,
  type ProtectionAnswer,
  type ProtectionAnswers,
} from '..';

/** Shillings to cents, so the tests read like the spec. */
export const kes = (shillings: number) => Math.round(shillings * 100);

export const asset = (over: Partial<Asset> = {}): Asset => ({
  id: 'asset',
  role: 'accessible',
  valueCents: 0,
  monthlyContributionCents: 0,
  ...over,
});

export const debt = (over: Partial<Debt> = {}): Debt => ({
  id: 'debt',
  kind: 'unsecured',
  balanceCents: 0,
  annualRateBps: 0,
  monthlyPaymentCents: 0,
  ...over,
});

export const income = (over: Partial<IncomeSource> = {}): IncomeSource => ({
  id: 'income',
  monthlyAmountCents: 0,
  reliability: 'guaranteed',
  continuesAfterFreedom: false,
  active: true,
  ...over,
});

export const answers = (...given: (ProtectionAnswer | null)[]): ProtectionAnswers =>
  given.map((answer, index) => ({ key: `q${index + 1}`, answer }));

export const allYes = answers(...Array<ProtectionAnswer>(10).fill('yes'));

/** Someone with everything in place. Tests change one thing at a time. */
export const settled = (over: Partial<NextStepInput> = {}): NextStepInput => ({
  incomeSources: [income({ monthlyAmountCents: kes(250_000) })],
  essentialLinesCents: [kes(100_000)],
  assets: [
    asset({ id: 'savings', valueCents: kes(600_000) }),
    asset({
      id: 'fund',
      role: 'long_term',
      valueCents: kes(5_000_000),
      monthlyContributionCents: kes(200_000),
    }),
  ],
  debts: [],
  protection: allYes,
  annualCostsCents: [kes(1_200_000)],
  birthYear: 1986,
  freedomAge: 60,
  today: { year: 2026, month: 12 },
  assumptions: DEFAULT_ASSUMPTIONS,
  ...over,
});
