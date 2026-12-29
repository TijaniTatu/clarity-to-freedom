import type { Cents } from '@/engine';

/** Whole shillings for display, such as "KES 37,500,000". */
export function formatMoney(cents: Cents, currency = 'KES'): string {
  const whole = Math.round(Math.abs(cents) / 100);
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${cents < 0 && whole > 0 ? '−' : ''}${currency} ${grouped}`;
}

/** Rounds down, so nobody is told they have more time than they do. */
export function formatMonths(months: number): string {
  const value = (Math.floor(months * 10 + 1e-9) / 10).toFixed(1).replace(/\.0$/, '');
  return `${value} ${value === '1' ? 'month' : 'months'}`;
}
