import { StyleSheet, View } from 'react-native';

import { common } from '@/content/common';
import type { Result } from '@/engine';

import { Text } from './Text';
import { spacing } from './theme';

type StatProps<T> = {
  label: string;
  result: Result<T>;
  format: (value: T) => string;
  note?: string;
};

/** Shows a figure, or says plainly that it is not known yet. It never falls back to zero. */
export function Stat<T>({ label, result, format, note }: StatProps<T>) {
  return (
    <View accessible style={styles.stat}>
      <Text variant="label">{label}</Text>
      {result.ok ? (
        <Text variant="figure">{format(result.value)}</Text>
      ) : (
        <>
          <Text>{common.notEnoughInformation}</Text>
          <Text variant="caption">{common.stillNeeded(result.missing)}</Text>
        </>
      )}
      {result.ok && note ? <Text variant="caption">{note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({ stat: { gap: spacing.xs } });
