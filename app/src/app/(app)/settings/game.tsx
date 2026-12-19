import { Stack } from 'expo-router';
import { View } from 'react-native';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { RowGroup, Section, SwitchRow } from '@/components/Section';
import { usePrefs } from '@/lib/prefs';
import { POINTS } from '@/data/game';
import { copy } from '@/copy/en';
import { space } from '@/theme';

const t = copy.game.settings;

/** Turn the game up or down (D-022). Calm mode is one switch; nothing is lost by turning it on. */
export default function GameSettings() {
  const [p, set] = usePrefs();
  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: t.title }} />
      <Text color="textSecondary">{t.lead}</Text>
      <RowGroup>
        <SwitchRow title={copy.game.calm.title} subtitle={copy.game.calm.body} value={p.calm} onValueChange={(v) => set({ calm: v })} />
      </RowGroup>
      {!p.calm ? (
        <RowGroup>
          <SwitchRow title={t.celebrations} subtitle={t.celebrationsHelp} value={p.celebrations} onValueChange={(v) => set({ celebrations: v })} />
          <SwitchRow title={t.badges} subtitle={t.badgesHelp} value={p.showBadges} onValueChange={(v) => set({ showBadges: v })} />
        </RowGroup>
      ) : null}
      <Section eyebrow={copy.game.points.title}>
        <Card tone="muted">
          <View style={{ gap: space[2] }}>
            <Rule icon="check-circle" text={`${copy.game.points.showUp}: ${POINTS.showUp}`} />
            <Rule icon="clock" text={`${copy.game.points.time}: ${copy.game.points.effortRule(POINTS.minutesPerPoint, POINTS.timeMax)}`} />
            <Rule icon="user" text={`${copy.game.points.body}: big areas 2, small areas 1, up to ${POINTS.bodyMax}`} />
            <Text variant="footnote" color="textSecondary">{copy.game.points.noRanking}</Text>
          </View>
        </Card>
      </Section>
      <Section eyebrow={t.fair}>
        <Card tone="muted">
          <View style={{ flexDirection: 'row', gap: space[3] }}>
            <Icon name="shield" size="md" color="textSecondary" />
            <Text variant="footnote" style={{ flex: 1 }}>{t.fairBody}</Text>
          </View>
        </Card>
      </Section>
    </Screen>
  );
}

function Rule({ icon, text }: { icon: 'check-circle' | 'clock' | 'user'; text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: space[2], alignItems: 'flex-start' }}>
      <View style={{ paddingTop: 3 }}><Icon name={icon} size="sm" color="textSecondary" /></View>
      <Text variant="callout" style={{ flex: 1 }}>{text}</Text>
    </View>
  );
}
