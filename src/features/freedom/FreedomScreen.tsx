import { tabs } from '@/content/tabs';
import { EmptyState, Screen } from '@/ui';

export function FreedomScreen() {
  return (
    <Screen title={tabs.freedom.title}>
      <EmptyState {...tabs.freedom.empty} />
    </Screen>
  );
}
