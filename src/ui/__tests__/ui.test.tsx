import { fireEvent, render, screen } from '@testing-library/react-native';

import { known, missing } from '@/engine';
import { MonthScreen } from '@/features/month/MonthScreen';

import { formatMoney, formatMonths, ProgressBar, Stat } from '..';
import { colors } from '../theme';

jest.mock('expo-router', () => ({ Link: ({ children }: { children: unknown }) => children }));

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
};

test.each([
  ['text', 'background'],
  ['text', 'surface'],
  ['textMuted', 'background'],
  ['textMuted', 'surface'],
  ['primary', 'background'],
  ['primary', 'surface'],
  ['primary', 'track'],
  ['onPrimary', 'primary'],
  ['onAction', 'action'],
  ['onAction', 'actionPressed'],
] as const)('%s on %s is readable', (foreground, background) => {
  expect(contrast(colors[foreground], colors[background])).toBeGreaterThanOrEqual(4.5);
});

test('money and months', () => {
  expect(formatMoney(3_750_000_000)).toBe('KES 37,500,000');
  expect(formatMoney(-123_456)).toBe('−KES 1,235');
  expect(formatMoney(-20)).toBe('KES 0');
  expect(formatMonths(4)).toBe('4 months');
  expect(formatMonths(1)).toBe('1 month');
  expect(formatMonths(0.99)).toBe('0.9 months');
});

test('an unknown figure says so and never shows zero', async () => {
  await render(<Stat label="Your runway" result={missing('income')} format={String} />);
  expect(screen.getByText('Not enough information yet')).toBeTruthy();
  expect(screen.getByText('Still needed: your income.')).toBeTruthy();
  expect(screen.queryByText(/0/)).toBeNull();
});

test('a known zero is shown', async () => {
  await render(<Stat label="Net worth" result={known(0)} format={(v) => formatMoney(v)} />);
  expect(screen.getByText('KES 0')).toBeTruthy();
});

test('progress is described to screen readers and stays in range', async () => {
  await render(<ProgressBar label="Freedom progress" value={1.4} />);
  expect(screen.getByLabelText('Freedom progress')).toHaveAccessibilityValue({ now: 100 });
});

test('month tab switches between its three views', async () => {
  await render(<MonthScreen />);
  expect(screen.getByText('No plan yet')).toBeTruthy();
  await fireEvent.press(screen.getByRole('tab', { name: 'Trends' }));
  expect(screen.getByText('Trends need a little time')).toBeTruthy();
  expect(screen.getByRole('tab', { name: 'Trends' })).toBeSelected();
});
