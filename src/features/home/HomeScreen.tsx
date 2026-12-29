import { tabs } from '@/content/tabs';
import { freedomNumber, missing, runway, DEFAULT_ASSUMPTIONS, type Runway } from '@/engine';
import { Card, EmptyState, formatMoney, formatMonths, Screen, Stat } from '@/ui';

const formatRunway = (value: Runway) =>
  value.kind === 'months' ? formatMonths(value.months) : tabs.home.noEssentialCosts;

/** There is no saved data until Phase 3, so the engine is asked with nothing entered. */
export function HomeScreen() {
  return (
    <Screen title={tabs.home.title}>
      <EmptyState {...tabs.home.empty} />
      <Card>
        <Stat
          label={tabs.home.runway}
          result={runway([], missing('essentialCosts'))}
          format={formatRunway}
        />
      </Card>
      <Card>
        <Stat
          label={tabs.home.freedomNumber}
          result={freedomNumber([], [], DEFAULT_ASSUMPTIONS.withdrawalRateBps)}
          format={formatMoney}
        />
      </Card>
    </Screen>
  );
}
