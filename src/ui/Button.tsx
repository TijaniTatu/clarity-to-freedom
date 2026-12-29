import { Pressable, StyleSheet } from 'react-native';

import { Text } from './Text';
import { colors, radius, spacing, TOUCH_TARGET } from './theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary';
  disabled?: boolean;
};

export function Button({ label, onPress, kind = 'primary', disabled = false }: ButtonProps) {
  const primary = kind === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary ? styles.primary : styles.secondary,
        pressed && (primary ? styles.primaryPressed : styles.secondaryPressed),
        disabled && styles.disabled,
      ]}>
      <Text variant="label" style={[styles.label, primary ? styles.onPrimary : styles.onSecondary]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: radius.md,
    justifyContent: 'center',
    minHeight: TOUCH_TARGET + 4,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  primary: { backgroundColor: colors.action },
  primaryPressed: { backgroundColor: colors.actionPressed },
  secondary: { borderColor: colors.primary, borderWidth: 1 },
  secondaryPressed: { backgroundColor: colors.track },
  disabled: { opacity: 0.5 },
  label: { textAlign: 'center' },
  onPrimary: { color: colors.onAction },
  onSecondary: { color: colors.primary },
});
