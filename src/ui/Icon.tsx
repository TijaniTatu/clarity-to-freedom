import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

const symbols = {
  home: { ios: 'house', android: 'home', web: 'home' },
  month: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
  wealth: { ios: 'chart.pie', android: 'pie_chart', web: 'pie_chart' },
  freedom: { ios: 'sun.horizon', android: 'wb_twilight', web: 'wb_twilight' },
  profile: { ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' },
} as const satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof symbols;

/** Decorative. Whatever contains the icon must carry the accessible label. */
export function Icon({
  name,
  color,
  size = 26,
}: {
  name: IconName;
  color: ColorValue;
  size?: number;
}) {
  return <SymbolView name={symbols[name]} tintColor={color} size={size} />;
}
