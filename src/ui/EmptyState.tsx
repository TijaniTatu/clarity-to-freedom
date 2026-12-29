import { Card } from './Card';
import { Text } from './Text';

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <Card>
      <Text variant="heading">{title}</Text>
      <Text>{body}</Text>
    </Card>
  );
}
