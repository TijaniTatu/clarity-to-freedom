import { StyleSheet, Text as NativeText, type TextProps as NativeTextProps } from 'react-native';

import { colors, fonts } from './theme';

type Variant = 'title' | 'figure' | 'heading' | 'body' | 'label' | 'caption';

export type TextProps = NativeTextProps & { variant?: Variant };

export function Text({ variant = 'body', style, ...props }: TextProps) {
  const isHeading = variant === 'title' || variant === 'heading';
  return (
    <NativeText
      accessibilityRole={isHeading ? 'header' : undefined}
      style={[styles[variant], style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.display, fontSize: 32, lineHeight: 40, color: colors.primary },
  figure: { fontFamily: fonts.display, fontSize: 28, lineHeight: 36, color: colors.primary },
  heading: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.primary },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.text },
  label: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20, color: colors.text },
  caption: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.textMuted },
});
