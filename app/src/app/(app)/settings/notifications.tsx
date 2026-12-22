import { Stack } from 'expo-router';
import { View } from 'react-native';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { RowGroup, Section, SwitchRow } from '@/components/Section';
import { usePrefs } from '@/lib/prefs';
import { copy } from '@/copy/en';
import { space } from '@/theme';

const t = copy.notifications;

export default function Notifications() {
  const [p, set] = usePrefs();
  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: t.title }} />
      <Text color="textSecondary">{t.lead}</Text>
      <Card tone="muted">
        <View style={{ flexDirection: 'row', gap: space[3] }}>
          <Icon name="info" size="md" color="textSecondary" />
          <Text variant="footnote" style={{ flex: 1 }}>{t.notLive}</Text>
        </View>
      </Card>
      <Section>
        <RowGroup>
          <SwitchRow title={t.weekStart} subtitle={t.weekStartBody} value={p.weekStart} onValueChange={(v) => set({ weekStart: v })} />
          <SwitchRow title={t.nudge} subtitle={t.nudgeBody} value={p.nudge} onValueChange={(v) => set({ nudge: v })} />
          <SwitchRow title={t.reactions} subtitle={t.reactionsBody} value={p.reactions} onValueChange={(v) => set({ reactions: v })} />
          <SwitchRow title={t.recap} subtitle={t.recapBody} value={p.recap} onValueChange={(v) => set({ recap: v })} />
          <SwitchRow title={t.milestones} subtitle={t.milestonesBody} value={p.milestones} onValueChange={(v) => set({ milestones: v })} />
        </RowGroup>
        <RowGroup>
          <SwitchRow title={t.quiet} subtitle={t.quietBody} value={p.quiet} onValueChange={(v) => set({ quiet: v })} />
        </RowGroup>
      </Section>
    </Screen>
  );
}
