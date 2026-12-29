import {
  comparePayoffs,
  debtsNotReducing,
  essentialMonthlyCosts,
  emergencyFund,
  foundationScore,
  freedomNumber,
  freedomPlan,
  known,
  missing,
  monthsUntilFreedom,
  netWorth,
  nextStep,
  payoffPlan,
  projectedPortfolio,
  realMonthlyRate,
  reliableMonthlyIncome,
  requiredMonthlyInvestment,
  runway,
  setupProgress,
  type NextStepInput,
} from '..';
import { roundCents, sumCents } from '../money';
import { allYes, answers, asset, debt, income, kes, settled } from './builders';

describe('money', () => {
  test('rounds half away from zero in both directions', () => {
    expect(roundCents(2.5)).toBe(3);
    expect(roundCents(-2.5)).toBe(-3);
    expect(Object.is(roundCents(-0.2), 0)).toBe(true);
  });

  test('refuses part cents and amounts too large to store', () => {
    expect(() => sumCents([10.5])).toThrow('whole cents');
    expect(() => roundCents(1e17)).toThrow('too large');
    expect(() => roundCents(NaN)).toThrow('finite');
  });
});

describe('missing information is never shown as zero', () => {
  test('nothing entered', () => {
    expect(netWorth([], [])).toEqual(missing('assets'));
    expect(reliableMonthlyIncome([])).toEqual(missing('income'));
    expect(essentialMonthlyCosts([], [])).toEqual(missing('essentialCosts'));
    expect(freedomNumber([], [], 400)).toEqual(missing('freedomCosts'));
    expect(runway([], missing('essentialCosts'))).toEqual(
      missing('accessibleAssets', 'essentialCosts'),
    );
  });

  test('an entered zero is a real answer', () => {
    expect(reliableMonthlyIncome([income()])).toEqual(known(0));
    expect(runway([asset()], known(kes(1000)))).toEqual(known({ kind: 'months', months: 0 }));
  });

  test('freedom plan lists everything it needs', () => {
    const result = freedomPlan(
      settled({ annualCostsCents: [], birthYear: null, freedomAge: null, assets: [] }),
    );
    expect(result).toEqual(missing('freedomCosts', 'birthYear', 'freedomAge', 'longTermAssets'));
  });
});

describe('everyday figures', () => {
  test('reliable income counts 70% of likely income and no variable or inactive income', () => {
    const sources = [
      income({ monthlyAmountCents: kes(100_000) }),
      income({ monthlyAmountCents: kes(50_000), reliability: 'likely' }),
      income({ monthlyAmountCents: kes(80_000), reliability: 'variable' }),
      income({ monthlyAmountCents: kes(90_000), active: false }),
    ];
    expect(reliableMonthlyIncome(sources)).toEqual(known(kes(135_000)));
  });

  test('a cleared debt stops counting toward essential costs', () => {
    const cleared = debt({ balanceCents: 0, monthlyPaymentCents: kes(20_000) });
    expect(essentialMonthlyCosts([kes(50_000)], [cleared])).toEqual(known(kes(50_000)));
  });

  test('long-term and personal assets do not extend the runway', () => {
    const assets = [
      asset({ valueCents: kes(100_000) }),
      asset({ role: 'long_term', valueCents: kes(900_000) }),
      asset({ role: 'personal', valueCents: kes(5_000_000) }),
    ];
    expect(runway(assets, known(kes(50_000)))).toEqual(known({ kind: 'months', months: 2 }));
  });

  test('no essential costs gives no number of months', () => {
    expect(runway([asset({ valueCents: 1 })], known(0))).toEqual(
      known({ kind: 'no_essential_costs' }),
    );
  });

  test('net worth can be negative', () => {
    expect(netWorth([], [debt({ balanceCents: kes(500) })])).toEqual(known(-kes(500)));
  });

  test('emergency fund shortfall stops at zero', () => {
    expect(emergencyFund([asset({ valueCents: kes(900) })], known(kes(100)), 6)).toEqual(
      known({ targetCents: kes(600), savedCents: kes(900), shortfallCents: 0 }),
    );
  });
});

describe('freedom', () => {
  const pension = (monthly: number) =>
    income({ monthlyAmountCents: kes(monthly), continuesAfterFreedom: true });

  test('a pension that covers everything needs no capital', () => {
    expect(freedomNumber([kes(100_000)], [pension(50_000)], 400)).toEqual(known(0));
    const plan = freedomPlan(
      settled({ annualCostsCents: [kes(100_000)], incomeSources: [pension(50_000)] }),
    );
    expect(plan).toMatchObject({ ok: true, value: { status: 'funded', progressToday: 1 } });
  });

  test('only guaranteed income that continues is subtracted', () => {
    const notCounted = [
      income({ monthlyAmountCents: kes(50_000) }),
      { ...pension(50_000), reliability: 'likely' as const },
      { ...pension(50_000), active: false },
    ];
    expect(freedomNumber([kes(400)], notCounted, 400)).toEqual(known(kes(10_000)));
  });

  test('growth equal to inflation adds nothing', () => {
    const monthlyRate = realMonthlyRate(600, 600);
    const growth = { startCents: kes(1000), months: 10, monthlyRate };
    expect(projectedPortfolio({ ...growth, monthlyContributionCents: kes(100) })).toBe(kes(2000));
    expect(requiredMonthlyInvestment(kes(2000), growth)).toBe(kes(100));
  });

  test('inflation above growth shrinks money in real terms', () => {
    const projected = projectedPortfolio({
      startCents: kes(1000),
      monthlyContributionCents: 0,
      months: 120,
      monthlyRate: realMonthlyRate(300, 800),
    });
    expect(projected).toBeLessThan(kes(1000));
    expect(projected).toBeGreaterThan(0);
  });

  test.each([
    [1000, 600],
    [300, 800],
    [600, 600],
  ])('investing the required amount reaches the target (%i, %i)', (nominal, inflation) => {
    const growth = {
      startCents: kes(250_000),
      months: 180,
      monthlyRate: realMonthlyRate(nominal, inflation),
    };
    const target = kes(10_000_000);
    const monthly = requiredMonthlyInvestment(target, growth)!;
    const reached = projectedPortfolio({ ...growth, monthlyContributionCents: monthly });
    expect(Math.abs(reached - target)).toBeLessThanOrEqual(kes(5));
  });

  test('freedom age already reached', () => {
    expect(monthsUntilFreedom(1960, 60, { year: 2026, month: 12 })).toEqual(known(0));
    const short = freedomPlan(settled({ birthYear: 1960 }));
    expect(short).toMatchObject({
      ok: true,
      value: { status: 'age_reached', requiredMonthlyCents: null },
    });
  });

  test('assumptions travel with the plan so a screen can show them', () => {
    const plan = freedomPlan(settled());
    expect(plan.ok && plan.value.assumptions.inflationBps).toBe(600);
  });

  test('a zero withdrawal rate is refused', () => {
    expect(() => freedomNumber([1], [], 0)).toThrow('above zero');
  });
});

describe('debts', () => {
  const stuck = debt({
    id: 'stuck',
    balanceCents: kes(100_000),
    annualRateBps: 2400,
    monthlyPaymentCents: kes(2_000),
  });

  test('a payment that only covers interest never clears', () => {
    expect(debtsNotReducing([stuck])).toEqual(['stuck']);
    expect(payoffPlan([stuck], 'avalanche')).toEqual({ kind: 'does_not_clear' });
    expect(comparePayoffs([stuck]).avalancheSavesCents).toBeNull();
  });

  test('a runaway balance stops safely', () => {
    const runaway = { ...stuck, annualRateBps: 50_000, monthlyPaymentCents: 0 };
    expect(payoffPlan([runaway], 'snowball')).toEqual({ kind: 'does_not_clear' });
  });

  test('extra money can clear a debt that was stuck', () => {
    expect(payoffPlan([stuck], 'avalanche', kes(10_000))).toMatchObject({ kind: 'clears' });
  });

  test('no debts, and interest-free debts', () => {
    expect(payoffPlan([], 'avalanche')).toMatchObject({ kind: 'clears', months: 0 });
    const family = debt({ balanceCents: kes(1000), monthlyPaymentCents: kes(300) });
    expect(payoffPlan([family], 'snowball')).toMatchObject({ months: 4, interestCents: 0 });
  });

  test('avalanche never costs more, and inputs are left untouched', () => {
    const debts = [
      stuck,
      debt({
        id: 'b',
        balanceCents: kes(30_000),
        annualRateBps: 900,
        monthlyPaymentCents: kes(4_000),
      }),
    ];
    const before = JSON.stringify(debts);
    expect(comparePayoffs(debts, kes(5_000)).avalancheSavesCents).toBeGreaterThanOrEqual(0);
    expect(JSON.stringify(debts)).toBe(before);
  });
});

describe('foundation score', () => {
  const full = settled({ assets: [asset({ valueCents: kes(9_000_000) })] });

  test('reaches exactly 100', () => {
    expect(foundationScore(full)).toMatchObject({ ok: true, value: { score: 100 } });
  });

  test('negative net worth earns nothing rather than taking points away', () => {
    const result = foundationScore({
      ...full,
      debts: [debt({ kind: 'mortgage', balanceCents: kes(90_000_000) })],
    });
    expect(result.ok && result.value.points.netAssets).toBe(0);
  });

  test('a mortgage does not count as debt load', () => {
    const mortgage = debt({
      kind: 'mortgage',
      balanceCents: 100,
      monthlyPaymentCents: kes(200_000),
    });
    const result = foundationScore({ ...full, debts: [mortgage] });
    expect(result.ok && result.value.points.debtLoad).toBe(13);
  });

  test('is withheld until eight protection answers are given', () => {
    const seven = answers('no', 'no', 'no', 'no', 'no', 'no', 'no', null, null, null);
    expect(foundationScore({ ...full, protection: seven })).toEqual(missing('protectionAnswers'));
    expect(setupProgress({ ...full, protection: seven })).toEqual({
      done: 3,
      total: 4,
      missing: ['protectionAnswers'],
    });
  });

  test('questions that do not apply are left out of the average', () => {
    const some = answers(
      'yes',
      'yes',
      'yes',
      'yes',
      'yes',
      'yes',
      'not_applicable',
      'not_applicable',
    );
    const result = foundationScore({ ...full, protection: some });
    expect(result.ok && result.value.points.protection).toBe(30);
  });
});

describe('next step', () => {
  const loan = (over = {}) =>
    debt({
      balanceCents: kes(500_000),
      annualRateBps: 1200,
      monthlyPaymentCents: kes(60_000),
      ...over,
    });
  const savings = (value: number) => [
    asset({ valueCents: kes(value) }),
    ...settled().assets.filter((a) => a.role === 'long_term'),
  ];

  const cases: [string, Partial<NextStepInput>, string][] = [
    [
      'basics first, whatever else is wrong',
      { incomeSources: [], debts: [loan({ monthlyPaymentCents: 0 })] },
      'add_basics',
    ],
    [
      'a debt that is not reducing',
      { debts: [loan({ monthlyPaymentCents: 0 })], assets: savings(0) },
      'debt_not_reducing',
    ],
    ['almost no runway', { debts: [loan()], assets: savings(50_000) }, 'runway_under_one_month'],
    ['heavy debt payments', { debts: [loan()], assets: savings(300_000) }, 'debt_payments_high'],
    [
      'a short emergency fund',
      { assets: savings(300_000), protection: answers('no') },
      'build_emergency_fund',
    ],
    ['a protection gap', { protection: answers('yes', 'unsure', 'no') }, 'review_protection'],
    ['too little invested', { annualCostsCents: [kes(20_000_000)] }, 'invest_more'],
    ['unknowns before praise', { birthYear: null }, 'complete_picture'],
    ['unanswered protection questions', { protection: answers('yes', null) }, 'complete_picture'],
    ['everything in place', {}, 'on_track'],
  ];

  test.each(cases)('%s', (_name, over, kind) => {
    expect(nextStep(settled(over)).kind).toBe(kind);
  });

  test('a clear "no" comes before an earlier "unsure"', () => {
    expect(nextStep(settled({ protection: answers('unsure', 'no') }))).toEqual({
      kind: 'review_protection',
      questionKey: 'q2',
    });
  });

  test('settled example really has every answer', () => {
    expect(allYes).toHaveLength(10);
  });
});
