import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/Text';
import { Button, IconButton } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { ActionSheet } from '@/components/Sheet';
import { ExerciseGlyph, exerciseSubtitle, openExercise } from '@/components/WorkoutParts';
import { useApi } from '@/lib/auth';
import { closeModal } from '@/lib/nav';
import { tap } from '@/lib/haptics';
import { useGroupGap, useWorkoutData } from '@/lib/useWorkoutData';
import { makeId, workoutStore } from '@/lib/workoutStore';
import { MUSCLES, type Muscle } from '@/data/game';
import { EQUIPMENT, EXERCISES, findExercise, searchExercises, type Equipment, type Exercise } from '@/data/exercises';
import { addExercises, recentExerciseIds, replaceExercise, MAX_EXERCISES } from '@/data/workout';
import { gapExercises, remainingGap } from '@/data/routines';
import { copy } from '@/copy/en';
import { layout, minTouchTarget, radius, space, typeStyle, useTheme } from '@/theme';

const t = copy.workout;
const p = t.picker;

/**
 * Pick exercises: search, equipment and body-area filters, your recent ones first, then your own and the library.
 * Adding is multi-select (tick several, add them in one go); replacing is a single tap.
 */
export default function AddExercise() {
  const api = useApi();
  const insets = useSafeAreaInsets();
  const { color } = useTheme();
  const { mode = 'add', key, from } = useLocalSearchParams<{ mode?: 'add' | 'replace'; key?: string; from?: 'start' }>();
  const replacing = mode === 'replace' && !!key;
  const { history, custom } = useWorkoutData();
  const [query, setQuery] = useState('');
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [muscle, setMuscle] = useState<Muscle | null>(null);
  const [sheet, setSheet] = useState<'equipment' | 'muscle' | null>(null);
  const [picked, setPicked] = useState<string[]>([]);

  const filter = { query, equipment, muscle };
  const filtering = !!query.trim() || !!equipment || !!muscle;
  const recent = useMemo(() => recentExerciseIds(history, 8).map((id) => findExercise(id, custom)).filter((e) => e.name !== 'Exercise'), [history, custom]);
  const mine = searchExercises(custom, filter);
  const library = searchExercises(EXERCISES, filter);
  const room = MAX_EXERCISES - (workoutStore.get()?.exercises.length ?? 0);
  const gap = useGroupGap();
  const stillNeeded = useMemo(() => remainingGap(gap, workoutStore.get(), custom), [gap, custom]);
  const fillers = useMemo(() => gapExercises(stillNeeded, [...custom, ...EXERCISES], history, 6), [stillNeeded, custom, history]);

  const choose = (e: Exercise) => {
    tap();
    if (replacing) {
      workoutStore.update((w) => replaceExercise(w, key!, e.id, history, makeId));
      closeModal();
      return;
    }
    setPicked((list) => (list.includes(e.id) ? list.filter((x) => x !== e.id) : list.length >= room ? list : [...list, e.id]));
  };

  const add = () => {
    workoutStore.start(api.userId);
    workoutStore.update((w) => addExercises(w, picked, history, makeId, workoutStore.restFor));
    if (from === 'start') router.replace('/workout'); else closeModal();
  };

  const row = (e: Exercise) => {
    const on = picked.includes(e.id);
    return (
      <Pressable key={e.id} accessibilityRole={replacing ? 'button' : 'checkbox'} accessibilityState={replacing ? undefined : { checked: on }}
        accessibilityLabel={`${e.name}, ${exerciseSubtitle(e)}`} onPress={() => choose(e)}
        style={({ pressed }) => [styles.row, { borderBottomColor: color.divider }, on && { backgroundColor: color.accentSubtle }, pressed && { opacity: 0.75 }]}>
        <View style={[styles.mark, { backgroundColor: on ? color.accent : 'transparent' }]} />
        <ExerciseGlyph exercise={e} onPress={() => openExercise(e.id)} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="headline" numberOfLines={2}>{e.name}</Text>
          <Text variant="footnote" color="textSecondary" numberOfLines={1}>{exerciseSubtitle(e)}</Text>
        </View>
        {replacing ? <Icon name="chevron-right" size="md" color="textTertiary" /> : (
          <View style={[styles.check, { borderColor: on ? color.accent : color.borderStrong, backgroundColor: on ? color.accent : 'transparent' }]}>
            {on ? <Icon name="check" size="sm" color="onAccent" /> : null}
          </View>
        )}
      </Pressable>
    );
  };

  const goCreate = () => router.push({ pathname: '/workout/new-exercise', params: { mode, ...(key ? { key } : {}), name: query.trim() } });

  return (
    <View style={[styles.root, { backgroundColor: color.bg, paddingTop: space[3] }]}>
      <View style={styles.head}>
        <IconButton icon="x" label={copy.common.close} tone="filled" onPress={closeModal} />
        <Text variant="title2" style={{ flex: 1 }} align="center">{replacing ? p.replaceTitle : p.title}</Text>
        <IconButton icon="plus" label={p.create} tone="filled" onPress={goCreate} />
      </View>
      <View style={styles.controls}>
        <View style={[styles.search, { backgroundColor: color.surface, borderColor: color.borderStrong }]}>
          <Icon name="search" size="md" color="textSecondary" />
          <TextInput value={query} onChangeText={setQuery} placeholder={p.search} placeholderTextColor={color.textTertiary} accessibilityLabel={p.search}
            autoCorrect={false} autoCapitalize="none" returnKeyType="search" style={[typeStyle('body'), styles.searchInput, { color: color.text }]} />
          {query ? <IconButton icon="x-circle" label={copy.common.cancel} onPress={() => setQuery('')} /> : null}
        </View>
        <View style={styles.filters}>
          <FilterButton label={equipment ? t.equipment[equipment] : `${p.all} · ${p.equipment}`} on={!!equipment} a11y={p.equipment} onPress={() => setSheet('equipment')} />
          <FilterButton label={muscle ? copy.game.muscle[muscle] : `${p.all} · ${p.muscle}`} on={!!muscle} a11y={p.muscle} onPress={() => setSheet('muscle')} />
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + space[8] }]} keyboardShouldPersistTaps="handled">
        {!filtering && !replacing && gap && fillers.length > 0 ? (
          <Group title={t.gap.pickerTitle} hint={`${t.gap.areas(stillNeeded.map((m) => copy.game.muscle[m]))} · ${gap.groupName}`}>{fillers.map(row)}</Group>
        ) : null}
        {!filtering && recent.length > 0 ? <Group title={p.recent}>{recent.map(row)}</Group> : null}
        {mine.length > 0 ? <Group title={p.custom}>{mine.map(row)}</Group> : null}
        {library.length > 0 ? <Group title={p.library}>{library.map(row)}</Group> : null}
        {library.length === 0 && mine.length === 0 ? (
          <View style={styles.none}>
            <Text color="textSecondary" align="center">{p.none}</Text>
          </View>
        ) : null}
        <View style={styles.none}><Button label={p.create} icon="plus" variant="secondary" onPress={goCreate} /></View>
      </ScrollView>

      {!replacing && picked.length > 0 ? (
        <View style={[styles.footer, { backgroundColor: color.bg, borderTopColor: color.divider, paddingBottom: insets.bottom + space[2] }]}>
          <Button label={p.add(picked.length)} icon="plus" onPress={add} />
        </View>
      ) : null}

      <ActionSheet visible={sheet === 'equipment'} title={p.equipment} onClose={() => setSheet(null)}
        actions={[{ label: p.all, icon: equipment === null ? 'check' : 'circle', onPress: () => setEquipment(null) },
          ...EQUIPMENT.map((q) => ({ label: t.equipment[q], icon: (equipment === q ? 'check' : 'circle') as 'check' | 'circle', onPress: () => setEquipment(q) }))]} />
      <ActionSheet visible={sheet === 'muscle'} title={p.muscle} onClose={() => setSheet(null)}
        actions={[{ label: p.all, icon: muscle === null ? 'check' : 'circle', onPress: () => setMuscle(null) },
          ...MUSCLES.map((m) => ({ label: copy.game.muscle[m], icon: (muscle === m ? 'check' : 'circle') as 'check' | 'circle', onPress: () => setMuscle(m) }))]} />
    </View>
  );
}

function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <View>
      <Text variant="eyebrow" color="textTertiary" style={styles.groupTitle} accessibilityRole="header">{title}</Text>
      {hint ? <Text variant="footnote" color="textSecondary" style={styles.groupTitle}>{hint}</Text> : null}
      {children}
    </View>
  );
}

function FilterButton({ label, on, a11y, onPress }: { label: string; on: boolean; a11y: string; onPress: () => void }) {
  const { color } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${a11y}: ${label}`} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [styles.filter, { borderColor: on ? color.accent : color.divider, backgroundColor: on ? color.accentSubtle : color.surface }, pressed && { opacity: 0.8 }]}>
      <Text variant="callout" color={on ? 'text' : 'textSecondary'} style={{ fontWeight: '600', flexShrink: 1 }} numberOfLines={1}>{label}</Text>
      <Icon name="chevron-down" size="sm" color={on ? 'accent' : 'textSecondary'} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: layout.screenMargin, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  controls: { padding: layout.screenMargin, gap: space[3], width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  search: { flexDirection: 'row', alignItems: 'center', gap: space[2], borderWidth: 1.5, borderRadius: radius.md, paddingLeft: space[3], minHeight: minTouchTarget + 4 },
  searchInput: { flex: 1, minHeight: minTouchTarget, paddingVertical: space[2] },
  filters: { flexDirection: 'row', gap: space[2] },
  filter: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[1], minHeight: minTouchTarget, borderRadius: radius.full, borderWidth: 1.5, paddingHorizontal: space[3] },
  list: { width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center', gap: space[4] },
  groupTitle: { paddingHorizontal: layout.screenMargin, paddingBottom: space[1] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingRight: layout.screenMargin, paddingVertical: space[2], minHeight: minTouchTarget + 16, borderBottomWidth: StyleSheet.hairlineWidth },
  mark: { width: 4, alignSelf: 'stretch', borderRadius: 2, marginRight: space[1] },
  check: { width: 26, height: 26, borderRadius: radius.full, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  none: { paddingHorizontal: layout.screenMargin, gap: space[3] },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], borderTopWidth: StyleSheet.hairlineWidth },
});
