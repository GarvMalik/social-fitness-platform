import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button, IconButton } from '@/components/Button';
import { Chip } from '@/components/Controls';
import { TextField } from '@/components/TextField';
import { Section } from '@/components/Section';
import { InlineError } from '@/components/Feedback';
import { ExerciseGlyph } from '@/components/WorkoutParts';
import { useApi } from '@/lib/auth';
import { closeModal } from '@/lib/nav';
import { errorMessage } from '@/lib/errors';
import { useWorkoutData } from '@/lib/useWorkoutData';
import { makeId, workoutStore } from '@/lib/workoutStore';
import { invalidate } from '@/data/query';
import { MUSCLES, type Muscle } from '@/data/game';
import { EQUIPMENT, type Equipment } from '@/data/exercises';
import { addExercises, replaceExercise } from '@/data/workout';
import { copy } from '@/copy/en';
import { minTouchTarget, space } from '@/theme';

const t = copy.workout;
const c = t.custom;

/** Make your own exercise: a name, the equipment, and which body areas it trains. It's added to the workout right away. */
export default function NewExercise() {
  const api = useApi();
  const params = useLocalSearchParams<{ mode?: 'add' | 'replace'; key?: string; name?: string }>();
  const { history } = useWorkoutData();
  const [name, setName] = useState(params.name ?? '');
  const [equipment, setEquipment] = useState<Equipment>('machine');
  const [primary, setPrimary] = useState<Muscle[]>([]);
  const [secondary, setSecondary] = useState<Muscle[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toggle = (list: Muscle[], m: Muscle) => (list.includes(m) ? list.filter((x) => x !== m) : [...list, m]);

  const save = async () => {
    if (!name.trim()) { setError(c.needName); return; }
    if (primary.length === 0) { setError(c.needArea); return; }
    setBusy(true); setError(null);
    try {
      const ex = await api.createCustomExercise({ name, equipment, primary, secondary: secondary.filter((m) => !primary.includes(m)) });
      invalidate();
      workoutStore.start(api.userId);
      if (params.mode === 'replace' && params.key) workoutStore.update((w) => replaceExercise(w, params.key!, ex.id, history, makeId));
      else workoutStore.update((w) => addExercises(w, [ex.id], history, makeId));
      router.dismissTo('/workout');
    } catch (e) {
      setError(errorMessage(e));
    } finally { setBusy(false); }
  };

  return (
    <Screen edges={['bottom']} gap={space[5]} footer={<Button label={c.save} icon="check" onPress={save} loading={busy} />}>
      <View style={styles.head}>
        <IconButton icon="arrow-left" label={copy.common.back} tone="filled" onPress={closeModal} />
        <Text variant="title2" style={{ flex: 1 }} align="center">{c.title}</Text>
        <ExerciseGlyph exercise={{ name, primary, secondary, custom: true }} />
      </View>
      <InlineError message={error} />
      <TextField label={c.name} placeholder={c.namePlaceholder} value={name} onChangeText={setName} maxLength={60} autoFocus={!params.name} />
      <Section eyebrow={c.equipment}>
        <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel={c.equipment}>
          {EQUIPMENT.map((q) => <Chip key={q} label={t.equipment[q]} selected={equipment === q} onPress={() => setEquipment(q)} />)}
        </View>
      </Section>
      <Section eyebrow={c.primary} hint={c.primaryHelp}>
        <View style={styles.chips}>
          {MUSCLES.map((m) => <Chip key={m} role="checkbox" label={copy.game.muscle[m]} selected={primary.includes(m)} onPress={() => { setPrimary((l) => toggle(l, m)); setSecondary((l) => l.filter((x) => x !== m)); }} />)}
        </View>
      </Section>
      <Section eyebrow={c.secondary}>
        <View style={styles.chips}>
          {MUSCLES.filter((m) => !primary.includes(m)).map((m) => <Chip key={m} role="checkbox" label={copy.game.muscle[m]} selected={secondary.includes(m)} onPress={() => setSecondary((l) => toggle(l, m))} />)}
        </View>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space[2], minHeight: minTouchTarget },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
});
