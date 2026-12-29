import { useState } from 'react';

import { tabs } from '@/content/tabs';
import { EmptyState, Screen, SegmentedControl } from '@/ui';

type Segment = keyof typeof tabs.month.segments;

const segments = (['plan', 'actual', 'trends'] as const).map((key) => ({
  key,
  label: tabs.month.segments[key],
}));

export function MonthScreen() {
  const [segment, setSegment] = useState<Segment>('plan');
  return (
    <Screen title={tabs.month.title}>
      <SegmentedControl options={segments} selected={segment} onSelect={setSegment} />
      <EmptyState {...tabs.month.empty[segment]} />
    </Screen>
  );
}
