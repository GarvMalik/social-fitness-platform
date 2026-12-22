import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from '@/components/Text';
import { IconButton } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Avatar } from '@/components/Avatar';
import { ActionSheet } from '@/components/Sheet';
import { confirm, useToast } from '@/components/Feedback';
import { Elapsed, ExerciseGlyph, GapCard } from '@/components/WorkoutParts';
import { useApi } from '@/lib/auth';
import { closeModal } from '@/lib/nav';
import { tap } from '@/lib/haptics';
import { errorMessage } from '@/lib/errors';
import { useGroupGap, useRoutines, useWorkoutData } from '@/lib/useWorkoutData';
import { makeId, useWorkout, workoutStore } from '@/lib/workoutStore';
import { invalidate } from '@/data/query';
import { findExercise } from '@/data/exercises';
import { routineSetCount, routineSummary, startFromRoutine, type Routine } from '@/data/routines';
import { copy } from '@/copy/en';
import { layout, minTouchTarget, radius, space, useTheme } from '@/theme';

const t = copy.workout;
const s = t.startScreen;

/**
 * Where a workout begins: an empty one, one of your routines, or a plan a group mate shared. When your Full body
 * group still has untrained areas this week, a quiet card offers exercises that fill them.
 */
export default function StartWorkout() {
  const api = useApi();
  const insets = useSafeAreaInsets();
  const { color } = useTheme();
  const toast = useToast();
  const running = useWorkout(api.userId);
  const { custom } = useWorkoutData();
  const { routines, reload } = useRoutines();
  const gap = useGroupGap();
  const [menu, setMenu] = useState<Routine | null>(null);

  const mine = routines.filter((r) => !r.owner);
  const shared = routines.filter((r) => r.owner);

  const go = () => router.replace('/workout');

  const startEmpty = () => {
    tap();
    workoutStore.start(api.userId);
    go();
  };

  const startRoutine = (r: Routine) => {
    tap();
    if (running && running.exercises.length > 0) { toast({ message: s.busy, icon: 'info' }); go(); return; }
    workoutStore.start(api.userId);
    let skipped = 0;
    workoutStore.update((w) => { const res = startFromRoutine({ ...w, exercises: [] }, r, custom, makeId); skipped = res.skipped; return res.workout; });
    if (skipped > 0) toast({ message: s.skipped(skipped), icon: 'info' });
    go();
  };

  const fillGap = () => {
    tap();
    workoutStore.start(api.userId);
    router.replace({ pathname: '/workout/add', params: { from: 'start' } });
  };

  const save = async (r: Routine, patch: Partial<Pick<Routine, 'shared' | 'name'>>, copyOf = false) => {
    try {
      await api.saveRoutine({ id: copyOf ? null : r.id, name: patch.name ?? r.name, exercises: r.exercises, shared: patch.shared ?? (copyOf ? false : r.shared) });
      if (copyOf) toast({ message: s.copied(r.name), icon: 'check' });
      invalidate(); reload();
    } catch (e) {
      toast({ message: errorMessage(e), icon: 'alert-circle' });
    }
  };

  const remove = async (r: Routine) => {
    if (!(await confirm(s.deleteConfirm(r.name), s.delete))) return;
    try { await api.deleteRoutine(r.id); toast({ message: s.deleted, icon: 'trash-2' }); invalidate(); reload(); } catch (e) { toast({ message: errorMessage(e), icon: 'alert-circle' }); }
  };

  return (
    <View style={[styles.root, { backgroundColor: color.bg, paddingTop: space[3] }]}>
      <View style={styles.head}>
        <IconButton icon="x" label={copy.common.close} tone="filled" onPress={closeModal} />
        <Text variant="title2" style={{ flex: 1 }} align="center" accessibilityRole="header">{s.title}</Text>
        <View style={{ width: minTouchTarget }} />
      </View>

      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + space[8] }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={running ? t.resume : `${s.empty}. ${s.emptyBody}`} onPress={running ? go : startEmpty}
          style={({ pressed }) => [styles.empty, { backgroundColor: color.accent, borderBottomColor: color.accentShade }, pressed && { transform: [{ translateY: 2 }], borderBottomWidth: 2 }]}>
          <MaterialCommunityIcons name={running ? 'play-circle-outline' : 'plus-circle-outline'} size={28} color={color.onAccent} aria-hidden />
          <View style={{ flex: 1 }}>
            <Text variant="headline" style={{ color: color.onAccent }}>{running ? t.resume : s.empty}</Text>
            {running ? <Elapsed startedAt={running.startedAt} variant="footnote" color="onAccent" />
              : <Text variant="footnote" style={{ color: color.onAccent, opacity: 0.85 }}>{s.emptyBody}</Text>}
          </View>
        </Pressable>

        {gap ? <GapCard gap={gap} onPress={fillGap} /> : null}

        <View style={{ gap: space[2] }}>
          <Text variant="eyebrow" color="textTertiary" accessibilityRole="header">{s.mine}</Text>
          {mine.length === 0 ? (
            <View style={[styles.none, { borderColor: color.divider }]}>
              <MaterialCommunityIcons name="clipboard-text-outline" size={28} color={color.textTertiary} aria-hidden />
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="headline">{s.noneTitle}</Text>
                <Text variant="footnote" color="textSecondary">{s.noneBody}</Text>
              </View>
            </View>
          ) : mine.map((r) => <RoutineRow key={r.id} r={r} custom={custom} onStart={() => startRoutine(r)} onMenu={() => setMenu(r)} />)}
        </View>

        {shared.length > 0 ? (
          <View style={{ gap: space[2] }}>
            <Text variant="eyebrow" color="textTertiary" accessibilityRole="header">{s.shared}</Text>
            {shared.map((r) => <RoutineRow key={r.id} r={r} custom={custom} onStart={() => startRoutine(r)} onMenu={() => setMenu(r)} />)}
          </View>
        ) : null}
      </ScrollView>

      <ActionSheet visible={!!menu} title={menu?.name ?? ''} onClose={() => setMenu(null)}
        actions={!menu ? [] : menu.owner ? [
          { label: s.startIt, icon: 'play', onPress: () => startRoutine(menu) },
          { label: s.copy, icon: 'copy', onPress: () => save(menu, {}, true) },
        ] : [
          { label: s.startIt, icon: 'play', onPress: () => startRoutine(menu) },
          menu.shared
            ? { label: s.unshare, icon: 'lock', onPress: () => save(menu, { shared: false }) }
            : { label: s.share, icon: 'users', onPress: () => save(menu, { shared: true }) },
          { label: s.delete, icon: 'trash-2', destructive: true, onPress: () => remove(menu) },
        ]} />
    </View>
  );
}

function RoutineRow({ r, custom, onStart, onMenu }: { r: Routine; custom: Parameters<typeof findExercise>[1]; onStart: () => void; onMenu: () => void }) {
  const { color } = useTheme();
  const first = r.exercises[0];
  const meta = s.meta(r.exercises.length, routineSetCount(r));
  const summary = routineSummary(r, s.summaryMore);
  return (
    <View style={[styles.routine, { backgroundColor: color.surface, borderColor: color.divider }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${s.startIt}: ${r.name}. ${summary}. ${meta}${r.owner ? `. ${s.by(r.owner.name)}` : ''}`}
        onPress={onStart} style={({ pressed }) => [styles.routineMain, pressed && { opacity: 0.75 }]}>
        {r.owner ? <Avatar name={r.owner.name} colorIndex={r.owner.colorIndex} size={44} />
          : first ? <ExerciseGlyph exercise={findExercise(first.exerciseId, custom)} /> : null}
        <View style={{ flex: 1, gap: 2 }}>
          <View style={styles.titleRow}>
            <Text variant="headline" numberOfLines={1} style={{ flexShrink: 1 }}>{r.name}</Text>
            {!r.owner && r.shared ? (
              <View style={[styles.tag, { backgroundColor: color.accentSubtle }]}>
                <Icon name="users" size="sm" color="accent" />
                <Text variant="caption" color="accent" style={{ fontWeight: '700' }}>{s.sharedTag}</Text>
              </View>
            ) : null}
          </View>
          <Text variant="footnote" color="textSecondary" numberOfLines={2}>{summary}</Text>
          <Text variant="caption" color="textTertiary">{r.owner ? `${s.by(r.owner.name)} · ${meta}` : meta}</Text>
        </View>
        <Icon name="play-circle" size="lg" color="accent" />
      </Pressable>
      <IconButton icon="more-horizontal" label={s.options(r.name)} onPress={onMenu} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: layout.screenMargin, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  list: { padding: layout.screenMargin, gap: space[5], width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  empty: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[4], borderRadius: radius.xl, borderBottomWidth: 4, minHeight: 72 },
  none: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[4], borderRadius: radius.xl, borderWidth: 1.5, borderStyle: 'dashed' },
  routine: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, paddingRight: space[1] },
  routineMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], minHeight: minTouchTarget + 24 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: space[2], paddingVertical: 2, borderRadius: radius.full },
});
