import type { BasisPoints, Cents } from './types';

/** Rounds half away from zero, so gains and losses round the same way. */
export function roundCents(value: number): Cents {
  if (!Number.isFinite(value)) throw new RangeError('Money must be a finite number');
  const rounded = Math.sign(value) * Math.round(Math.abs(value));
  if (!Number.isSafeInteger(rounded)) throw new RangeError('Money is too large to store exactly');
  return rounded === 0 ? 0 : rounded;
}

/** Guards the edge of the engine. A failure here is a bug in the caller, not a user error. */
export function assertCents(value: number, name: string): void {
  if (!Number.isSafeInteger(value)) throw new RangeError(`${name} must be whole cents`);
}

export function assertPositiveCents(value: number, name: string): void {
  assertCents(value, name);
  if (value < 0) throw new RangeError(`${name} cannot be negative`);
}

export function sumCents(values: readonly Cents[]): Cents {
  const total = values.reduce((sum, value) => {
    assertCents(value, 'Amount');
    return sum + value;
  }, 0);
  assertCents(total, 'Total');
  return total;
}

export function rateFromBps(bps: BasisPoints): number {
  if (!Number.isFinite(bps)) throw new RangeError('Rate must be a finite number');
  return bps / 10_000;
}

export function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value));
}
