import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { IconButton } from '@/components/Button';
import { Section } from '@/components/Section';
import { BodyMap } from '@/components/BodyMap';
import { exerciseSubtitle } from '@/components/WorkoutParts';
import { closeModal } from '@/lib/nav';
import { useWorkoutData } from '@/lib/useWorkoutData';
import { exerciseFocus, type Anatomy } from '@/data/anatomy';
import { findExercise } from '@/data/exercises';
import { bestE1rm, formatKg, previousSets } from '@/data/workout';
import { copy } from '@/copy/en';
import { minTouchTarget, radius, space, useTheme } from '@/theme';

const t = copy.workout.about;
const body = copy.game.body;

/** An exercise's page: the muscles it works on the body figure (main bright, helpers lighter) and your numbers. */
export default function ExerciseAbout() {
  const { id = '' } = useLocalSearchParams<{ id?: string }>();
  const { custom, history } = useWorkoutData();
  const exercise = findExercise(id, custom);
  const focus = useMemo(() => exerciseFocus(exercise), [exercise]);
  const last = previousSets(history, exercise.id);
  const best = bestE1rm(history, exercise.id);

  return (
    <Screen edges={['bottom']} gap={space[5]}>
      <View style={styles.head}>
        <IconButton icon="x" label={copy.common.close} tone="filled" onPress={closeModal} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="title2" accessibilityRole="header" numberOfLines={2}>{exercise.name}</Text>
          <Text variant="footnote" color="textSecondary">{exerciseSubtitle(exercise)}</Text>
        </View>
      </View>

      <View style={{ gap: space[2] }}>
        <BodyMap focus={focus} size={240} />
        <Text variant="caption" color="textTertiary" align="center">{body.focusLegend}</Text>
      </View>

      <Section eyebrow={body.main}><Tags list={focus.primary} strong /></Section>
      {focus.secondary.length ? <Section eyebrow={body.also}><Tags list={focus.secondary} /></Section> : null}

      <Section eyebrow={t.yours}>
        {last.length ? (
          <View style={{ gap: space[1] }}>
            <Text variant="body">{t.last(last.map((s) => `${formatKg(s.kg)} kg × ${s.reps}`).join(', '))}</Text>
            {best > 0 ? <Text variant="footnote" color="textSecondary">{t.best(formatKg(Math.round(best)))}</Text> : null}
          </View>
        ) : <Text variant="body" color="textSecondary">{t.none}</Text>}
      </Section>
    </Screen>
  );
}

function Tags({ list, strong }: { list: readonly Anatomy[]; strong?: boolean }) {
  const { color } = useTheme();
  return (
    <View style={styles.tags}>
      {list.map((a) => (
        <View key={a} style={[styles.tag, { backgroundColor: strong ? color.accent : color.accentSubtle }]}>
          <Text variant="footnote" style={{ color: strong ? color.onAccent : color.text, fontWeight: '600' }}>{copy.game.anatomy[a]}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: minTouchTarget },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  tag: { paddingHorizontal: space[3], paddingVertical: space[1], borderRadius: radius.full },
});
