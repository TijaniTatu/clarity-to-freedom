import { Link } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { common } from '@/content/common';

import { Icon } from './Icon';
import { Text } from './Text';
import { colors, spacing, TOUCH_TARGET } from './theme';

/** Layout for the four tabs: one short title, the profile button, then the content. */
export function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text variant="title" style={styles.title}>
            {title}
          </Text>
          <Link href="/profile" asChild>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={common.openProfile}
              style={styles.profile}>
              <Icon name="profile" color={colors.primary} size={30} />
            </Pressable>
          </Link>
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: colors.background, flex: 1 },
  content: { gap: spacing.md, padding: spacing.md, paddingBottom: spacing.xl },
  header: { alignItems: 'center', flexDirection: 'row', gap: spacing.md },
  title: { flex: 1 },
  profile: {
    alignItems: 'center',
    height: TOUCH_TARGET,
    justifyContent: 'center',
    width: TOUCH_TARGET,
  },
});
