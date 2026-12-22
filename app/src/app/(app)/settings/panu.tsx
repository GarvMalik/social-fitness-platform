import { useState } from 'react';
import { Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { Chip } from '@/components/Controls';
import { RowGroup, Section, SwitchRow } from '@/components/Section';
import { Panda, type PandaMood } from '@/components/Panda';
import { usePrefs } from '@/lib/prefs';
import { copy } from '@/copy/en';
import { radius, space, useTheme } from '@/theme';

const t = copy.panu;
const MOODS = Object.keys(t.moods) as PandaMood[];

/** Meet Panu: try every mood, read Panu's promises, and switch the panda off if it isn't for you. */
export default function MeetPanu() {
  const [p, set] = usePrefs();
  const { color } = useTheme();
  const [mood, setMood] = useState<PandaMood>('wave');
  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: t.meet }} />
      <View style={[styles.stage, { backgroundColor: color.accentSubtle }]}>
        <View style={[styles.floor, { backgroundColor: color.surface }]} />
        <Panda mood={mood} size={168} label={`${t.label}: ${t.moods[mood]}`} />
      </View>
      <Text color="textSecondary">{t.meetLead}</Text>

      <Section eyebrow={t.moodsTitle}>
        <View accessibilityRole="radiogroup" accessibilityLabel={t.moodsTitle} style={styles.chips}>
          {MOODS.map((m) => <Chip key={m} label={t.moods[m]} selected={m === mood} onPress={() => setMood(m)} />)}
        </View>
      </Section>

      <RowGroup>
        <SwitchRow title={t.show} subtitle={t.showHelp} value={p.mascot} onValueChange={(v) => set({ mascot: v })} />
      </RowGroup>

      <Section eyebrow={t.rules}>
        <Card tone="muted">
          {t.promises.map((line) => (
            <View key={line} style={styles.rule}>
              <View style={{ paddingTop: 2 }}><Icon name="heart" size="sm" color="accent" /></View>
              <Text variant="callout" style={{ flex: 1 }}>{line}</Text>
            </View>
          ))}
        </Card>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'flex-end', paddingTop: space[8] + space[4], borderRadius: radius.xl, overflow: 'hidden' },
  floor: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 34 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  rule: { flexDirection: 'row', gap: space[2], alignItems: 'flex-start' },
});
