/** Whole cents. KES 1 = 100. */
export type Cents = number;
/** Basis points. 4% = 400. */
export type BasisPoints = number;

/** A calendar month passed in by the caller. The engine never reads the clock. */
export type YearMonth = { year: number; month: number };

export type AssetRole = 'accessible' | 'long_term' | 'personal';

export type Asset = {
  id: string;
  role: AssetRole;
  valueCents: Cents;
  monthlyContributionCents: Cents;
};

export type DebtKind = 'mortgage' | 'secured' | 'unsecured' | 'informal';

export type Debt = {
  id: string;
  kind: DebtKind;
  balanceCents: Cents;
  annualRateBps: BasisPoints;
  monthlyPaymentCents: Cents;
};

export type IncomeReliability = 'guaranteed' | 'likely' | 'variable';

export type IncomeSource = {
  id: string;
  monthlyAmountCents: Cents;
  reliability: IncomeReliability;
  continuesAfterFreedom: boolean;
  active: boolean;
};

export type ProtectionAnswer = 'yes' | 'unsure' | 'no' | 'not_applicable';

/** `null` means the question has not been answered. */
export type ProtectionAnswers = readonly {
  key: string;
  answer: ProtectionAnswer | null;
}[];

export type Assumptions = {
  withdrawalRateBps: BasisPoints;
  nominalGrowthBps: BasisPoints;
  inflationBps: BasisPoints;
  emergencyFundMonths: number;
};

/** Placeholders until the client approves them. The user can change every one. */
export const DEFAULT_ASSUMPTIONS: Assumptions = {
  withdrawalRateBps: 400,
  nominalGrowthBps: 1000,
  inflationBps: 600,
  emergencyFundMonths: 6,
};

export type MissingInput =
  | 'income'
  | 'essentialCosts'
  | 'assets'
  | 'accessibleAssets'
  | 'longTermAssets'
  | 'freedomCosts'
  | 'birthYear'
  | 'freedomAge'
  | 'protectionAnswers';

/** Every figure is either known, or says exactly what is needed to know it. */
export type Result<T> = { ok: true; value: T } | { ok: false; missing: MissingInput[] };

export function known<T>(value: T): Result<T> {
  return { ok: true, value };
}

export function missing(...inputs: MissingInput[]): { ok: false; missing: MissingInput[] } {
  return { ok: false, missing: [...new Set(inputs)] };
}

export function missingFrom(...results: Result<unknown>[]): MissingInput[] {
  return [...new Set(results.flatMap((result) => (result.ok ? [] : result.missing)))];
}
