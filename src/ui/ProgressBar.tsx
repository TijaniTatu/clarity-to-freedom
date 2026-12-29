import { StyleSheet, View } from 'react-native';

import { colors, radius } from './theme';

type ProgressBarProps = {
  /** What is being measured, for screen readers. */
  label: string;
  /** 0 to 1. Values outside that range fill or empty the bar. */
  value: number;
};

export function ProgressBar({ label, value }: ProgressBarProps) {
  const percent = Math.floor(Math.min(1, Math.max(0, value)) * 100);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={styles.track}>
      <View style={[styles.fill, { width: `${percent}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: colors.track,
    borderColor: colors.textMuted,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 12,
    overflow: 'hidden',
  },
  fill: { backgroundColor: colors.accent, height: '100%' },
});
