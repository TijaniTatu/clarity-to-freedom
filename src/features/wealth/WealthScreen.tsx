import { tabs } from '@/content/tabs';
import { netWorth } from '@/engine';
import { Card, EmptyState, formatMoney, Screen, Stat } from '@/ui';

export function WealthScreen() {
  return (
    <Screen title={tabs.wealth.title}>
      <Card>
        <Stat label={tabs.wealth.netWorth} result={netWorth([], [])} format={formatMoney} />
      </Card>
      <EmptyState {...tabs.wealth.empty} />
    </Screen>
  );
}
