import { ScrollView, StyleSheet } from 'react-native';

import { common } from '@/content/common';
import { profile } from '@/content/tabs';
import { colors, EmptyState, spacing } from '@/ui';

export function ProfileScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <EmptyState title={profile.privacyTitle} body={common.privacy} />
      <EmptyState title={profile.comingTitle} body={profile.comingBody} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background },
  content: { gap: spacing.md, padding: spacing.md },
});
