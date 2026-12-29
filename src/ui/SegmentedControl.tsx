import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from './Text';
import { colors, radius, spacing, TOUCH_TARGET } from './theme';

type SegmentedControlProps<Key extends string> = {
  options: readonly { key: Key; label: string }[];
  selected: Key;
  onSelect: (key: Key) => void;
};

export function SegmentedControl<Key extends string>({
  options,
  selected,
  onSelect,
}: SegmentedControlProps<Key>) {
  return (
    <View accessibilityRole="tablist" style={styles.row}>
      {options.map(({ key, label }) => {
        const active = key === selected;
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(key)}
            style={[styles.segment, active && styles.active]}>
            <Text variant="label" style={active ? styles.activeLabel : styles.label}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    borderColor: colors.primary,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  segment: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    minHeight: TOUCH_TARGET,
    padding: spacing.sm,
  },
  active: { backgroundColor: colors.primary },
  label: { color: colors.primary, textAlign: 'center' },
  activeLabel: { color: colors.onPrimary, textAlign: 'center' },
});
