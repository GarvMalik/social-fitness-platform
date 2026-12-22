import { memo, useCallback, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from '@/components/Text';
import { Button, IconButton } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { ActionSheet, type SheetAction } from '@/components/Sheet';
import { EmptyState } from '@/components/EmptyState';
import { confirm, useToast } from '@/components/Feedback';
import {
  Elapsed, ExerciseGlyph, MuscleDistribution, NewBestToast, NextStepCard, RestCountdown, SheetModal, TrophyMark,
} from '@/components/WorkoutParts';
import { useApi } from '@/lib/auth';
import { closeModal } from '@/lib/nav';
import { tap } from '@/lib/haptics';
import { useGameUi, usePrefs } from '@/lib/prefs';
import { useGroupGap, useWorkoutData } from '@/lib/useWorkoutData';
import { useIncomingCheers } from '@/lib/live';
import { CheersStrip, LiveNowCard, LiveOptIn, LiveStatus } from '@/components/LiveParts';
import { makeId, useWorkout, workoutStore } from '@/lib/workoutStore';
import { findExercise, type Exercise } from '@/data/exercises';
import { exerciseSessions, nextStep } from '@/data/progress';
import {
  addSet, adjustRest, bestE1rm, doneSetCount, e1rm, formatKg, linkSuperset, moveExercise, muscleSetCounts, parseKg, parseReps,
  previousSets, recordSetIds, REST_OPTIONS, removeExercise, removeSet, setNote, setRest, setValues, skipRest, toggleSet, unlinkSuperset,
  fillSets, updateSet, workoutMuscles, workoutVolume, type DoneSet, type LiveExercise, type LiveSet, type LiveWorkout, type WorkoutRecord,
} from '@/data/workout';
import { copy } from '@/copy/en';
import { layout, memberColor, minTouchTarget, radius, space, typeStyle, useTheme } from '@/theme';

const t = copy.workout;

const restLabel = (sec: number) => (sec === 0 ? t.restOff : sec < 60 ? `${sec} s` : sec % 60 ? `${Math.floor(sec / 60)} min ${sec % 60} s` : `${sec / 60} min`);

/** Opens the next sheet once the current one has slid away (iOS can't present two modals at once). */
const later = (fn: () => void) => setTimeout(fn, Platform.OS === 'ios' ? 400 : 0);

type Menu = { kind: 'exercise' | 'rest' | 'superset'; key: string } | { kind: 'set'; key: string; setId: string; n: number } | null;

/**
 * The live workout (after strength loggers like Hevy, in Talkoot's calm voice): a header with time, volume and
 * sets, one card per exercise with a sets table, rest timers, and a Finish button. Swipe down or tap the chevron
 * to minimise it; it keeps running in the bar above the tabs and on the device until you finish or discard it.
 */
export default function WorkoutScreen() {
  const api = useApi();
  const insets = useSafeAreaInsets();
  const { color } = useTheme();
  const ui = useGameUi();
  const toast = useToast();
  // Opening this screen starts a workout if none is running.
  useState(() => workoutStore.start(api.userId));
  const w = useWorkout(api.userId);
  const { history, custom } = useWorkoutData();
  const gap = useGroupGap();
  const [prefs] = usePrefs();
  const cheers = useIncomingCheers(prefs.liveShare === true);
  const [menu, setMenu] = useState<Menu>(null);
  const [reorder, setReorder] = useState(false);
  const [muscles, setMuscles] = useState(false);
  const [best, setBest] = useState<{ id: number; name: string; kg: string } | null>(null);
  const clearBest = useCallback(() => setBest(null), []);

  const onTick = useCallback((ex: LiveExercise, set: LiveSet, prev: DoneSet | undefined) => {
    const was = set.done;
    const ok = workoutStore.update((cur) => toggleSet(cur, ex.key, set.id, prev));
    if (!ok) { toast({ message: t.needReps, icon: 'edit-3' }); return; }
    if (was) return;
    // A new best: beats your history and every set of this exercise already ticked today.
    const v = setValues(set, prev);
    const record = bestE1rm(history, ex.exerciseId);
    if (!v || record <= 0) return;
    const today = Math.max(record, ...ex.sets.filter((s) => s.done && s.id !== set.id).map((s) => e1rm(parseKg(s.kg) ?? 0, parseReps(s.reps) ?? 0)));
    const mine = e1rm(v.kg, v.reps);
    if (mine <= today) return;
    const name = findExercise(ex.exerciseId, custom).name;
    if (ui.celebrations) setBest({ id: Date.now(), name, kg: formatKg(mine) });
    else toast({ message: `${t.record}: ${name}, ${formatKg(mine)} kg`, icon: 'award' });
  }, [history, custom, ui.celebrations, toast]);

  if (!w) return <View style={{ flex: 1, backgroundColor: color.bg }} />;

  const sets = doneSetCount(w);
  const exName = (key: string) => findExercise(w.exercises.find((e) => e.key === key)?.exerciseId ?? '', custom).name;
  const menuEx = menu ? w.exercises.find((e) => e.key === menu.key) : undefined;

  const discard = async () => {
    if (w.exercises.length > 0 && !(await confirm(t.discardConfirm, t.discardYes))) return;
    workoutStore.clear();
    toast({ message: t.discarded, icon: 'trash-2' });
    closeModal();
  };

  const exerciseActions = (ex: LiveExercise): SheetAction[] => [
    ...(w.exercises.length > 1 ? [{ label: t.reorder, icon: 'list' as const, onPress: () => later(() => setReorder(true)) }] : []),
    { label: t.progress.menu, icon: 'trending-up', onPress: () => router.push({ pathname: '/workout/exercise', params: { id: ex.exerciseId } }) },
    { label: t.replace, icon: 'refresh-cw', onPress: () => router.push({ pathname: '/workout/add', params: { mode: 'replace', key: ex.key } }) },
    ...(ex.superset !== null
      ? [{ label: t.unsuperset, icon: 'scissors' as const, onPress: () => workoutStore.update((c) => unlinkSuperset(c, ex.key)) }]
      : w.exercises.length > 1 ? [{ label: t.superset, icon: 'link' as const, onPress: () => later(() => setMenu({ kind: 'superset', key: ex.key })) }] : []),
    { label: t.remove, icon: 'x', destructive: true, onPress: () => later(async () => {
      if (ex.sets.some((s) => s.done) && !(await confirm(t.removeConfirm(findExercise(ex.exerciseId, custom).name), t.remove))) return;
      workoutStore.update((c) => removeExercise(c, ex.key));
    }) },
  ];

  return (
    <View style={[styles.root, { backgroundColor: color.bg, paddingTop: Platform.OS === 'ios' ? space[2] : insets.top + space[2] }]}>
      <View style={[styles.header, { borderBottomColor: color.divider }]}>
        <View style={styles.headerRow}>
          <IconButton icon="chevron-down" label={t.collapse} tone="filled" onPress={closeModal} />
          <Text variant="title2" style={{ flex: 1 }} numberOfLines={1}>{t.title}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={t.distribution.open} onPress={() => { tap(); setMuscles(true); }} hitSlop={4}
            style={({ pressed }) => [styles.bodyBtn, { backgroundColor: color.surfaceMuted }, pressed && { opacity: 0.6 }]}>
            <MaterialCommunityIcons name="human" size={24} color={color.accent} aria-hidden />
          </Pressable>
          <Button label={t.finish} size="sm" onPress={() => router.push('/workout/finish')} />
        </View>
        <View style={styles.stats} accessibilityRole="summary">
          <Stat label={t.duration}><Elapsed startedAt={w.startedAt} /></Stat>
          <Stat label={t.volume}><Text variant="headline" style={styles.num}>{t.kg(workoutVolume(w))}</Text></Stat>
          <Stat label={t.sets}><Text variant="headline" style={styles.num}>{sets}</Text></Stat>
        </View>
        {prefs.liveShare !== null || cheers.length > 0 ? (
          <View style={styles.liveRow}>
            <LiveStatus />
            <CheersStrip cheers={cheers} />
          </View>
        ) : null}
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + (w.rest ? 120 : space[8]) }]} keyboardShouldPersistTaps="handled">
          <LiveOptIn />
          {w.exercises.length === 0 ? <EmptyState title={t.emptyTitle} body={t.emptyBody} art="lift" /> : null}
          {gap && gap.missing.every((m) => workoutMuscles(w, custom).includes(m)) ? (
            <View style={[styles.covered, { backgroundColor: color.successSubtle }]} accessibilityRole="text" accessibilityLiveRegion="polite">
              <MaterialCommunityIcons name="puzzle-check-outline" size={22} color={color.success} aria-hidden />
              <Text variant="footnote" style={{ flex: 1, fontWeight: '600' }}>{t.gap.covered(gap.groupName)}</Text>
            </View>
          ) : null}
          {w.exercises.map((ex) => (
            <ExerciseCard key={ex.key} ex={ex} exercise={findExercise(ex.exerciseId, custom)} history={history}
              onTick={onTick} onMenu={setMenu} />
          ))}
          <Button label={t.addExercise} icon="plus" onPress={() => router.push({ pathname: '/workout/add', params: { mode: 'add' } })} />
          {prefs.liveShare ? <LiveNowCard title={copy.workout.live.together} /> : null}
          <Button label={t.discard} variant="danger" icon="trash-2" onPress={discard} />
        </ScrollView>
      </KeyboardAvoidingView>

      {w.rest ? <RestBar w={w} bottom={insets.bottom} /> : null}
      <NewBestToast toast={best} onDone={clearBest} />

      <ActionSheet visible={menu?.kind === 'exercise' && !!menuEx} title={menuEx ? t.menu(findExercise(menuEx.exerciseId, custom).name) : ''}
        actions={menuEx ? exerciseActions(menuEx) : []} onClose={() => setMenu(null)} />
      <ActionSheet visible={menu?.kind === 'rest' && !!menuEx} title={`${t.restTitle}. ${t.restHelp}`} onClose={() => setMenu(null)}
        actions={REST_OPTIONS.map((sec) => ({ label: restLabel(sec), icon: menuEx?.restSec === sec ? 'check' : sec === 0 ? 'slash' : 'clock', onPress: () => {
          if (!menuEx) return;
          workoutStore.update((c) => setRest(c, menuEx.key, sec));
          workoutStore.rememberRest(menuEx.exerciseId, sec);
        } }))} />
      <ActionSheet visible={menu?.kind === 'superset' && !!menuEx} title={`${t.supersetTitle}. ${t.supersetHelp}`} onClose={() => setMenu(null)}
        actions={w.exercises.filter((e) => e.key !== menu?.key).map((e) => ({ label: exName(e.key), icon: 'link', onPress: () => { if (menu) workoutStore.update((c) => linkSuperset(c, menu.key, e.key)); } }))} />
      <ActionSheet visible={menu?.kind === 'set'} title={menu?.kind === 'set' ? t.setActions(menu.n) : ''} onClose={() => setMenu(null)}
        actions={[{ label: t.removeSet, icon: 'trash-2', destructive: true, onPress: () => { if (menu?.kind === 'set') workoutStore.update((c) => removeSet(c, menu.key, menu.setId)); } }]} />

      <SheetModal visible={reorder} title={t.reorderTitle} onClose={() => setReorder(false)}>
        {w.exercises.map((e, i) => {
          const x = findExercise(e.exerciseId, custom);
          return (
            <View key={e.key} style={[styles.reorderRow, { borderColor: color.divider }]}>
              <ExerciseGlyph exercise={x} size={36} />
              <Text style={{ flex: 1 }} numberOfLines={2}>{x.name}</Text>
              <IconButton icon="arrow-up" label={t.moveUp(x.name)} onPress={() => workoutStore.update((c) => moveExercise(c, e.key, -1))} tone={i === 0 ? 'plain' : 'filled'} />
              <IconButton icon="arrow-down" label={t.moveDown(x.name)} onPress={() => workoutStore.update((c) => moveExercise(c, e.key, 1))} tone={i === w.exercises.length - 1 ? 'plain' : 'filled'} />
            </View>
          );
        })}
      </SheetModal>
      <SheetModal visible={muscles} title={t.distribution.title} subtitle={t.distribution.lead} onClose={() => setMuscles(false)}>
        <MuscleDistribution counts={muscleSetCounts(w, custom)} />
      </SheetModal>
    </View>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text variant="caption" color="textSecondary">{label}</Text>
      {children}
    </View>
  );
}

function RestBar({ w, bottom }: { w: LiveWorkout; bottom: number }) {
  const { color } = useTheme();
  if (!w.rest) return null;
  return (
    <View style={[styles.rest, { backgroundColor: color.surface, borderColor: color.divider, paddingBottom: bottom + space[3] }]}>
      <View style={styles.restInner}>
        <Icon name="clock" size="md" color="accent" />
        <RestCountdown endsAt={w.rest.endsAt} total={w.rest.total} />
        <Pressable accessibilityRole="button" accessibilityLabel={t.restLess} onPress={() => { tap(); workoutStore.update((c) => adjustRest(c, -15)); }} style={[styles.restBtn, { backgroundColor: color.surfaceMuted }]}>
          <Text variant="callout" style={{ fontWeight: '700' }}>−15</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t.restMore} onPress={() => { tap(); workoutStore.update((c) => adjustRest(c, 15)); }} style={[styles.restBtn, { backgroundColor: color.surfaceMuted }]}>
          <Text variant="callout" style={{ fontWeight: '700' }}>+15</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t.restSkip} onPress={() => { tap(); workoutStore.update(skipRest); }} style={[styles.restBtn, { backgroundColor: color.accent }]}>
          <Icon name="skip-forward" size="md" color="onAccent" />
        </Pressable>
      </View>
    </View>
  );
}

type CardProps = {
  ex: LiveExercise; exercise: Exercise; history: WorkoutRecord[];
  onTick: (ex: LiveExercise, set: LiveSet, prev: DoneSet | undefined) => void;
  onMenu: (m: Menu) => void;
};

const ExerciseCard = memo(function ExerciseCard({ ex, exercise, history, onTick, onMenu }: CardProps) {
  const { color, memberColors } = useTheme();
  const prev = useMemo(() => previousSets(history, ex.exerciseId), [history, ex.exerciseId]);
  const records = recordSetIds(ex, bestE1rm(history, ex.exerciseId));
  const [noteOpen, setNoteOpen] = useState(ex.note.length > 0);
  const bodyweight = exercise.equipment === 'bodyweight';
  const tag = ex.superset !== null ? memberColor(memberColors, ex.superset + 1) : null;
  const step = useMemo(() => nextStep(exerciseSessions(history, ex.exerciseId), exercise.equipment), [history, ex.exerciseId, exercise.equipment]);
  // Show the hint only while "Use" would still fill something.
  const untouched = !!step && fillSets({ id: '', clientKey: '', userId: '', startedAt: '', rest: null, exercises: [ex] }, ex.key, step.kg, step.reps, step.last).exercises[0] !== ex;
  return (
    <View style={[styles.card, { backgroundColor: color.surface, borderColor: color.divider }, tag ? { borderLeftColor: tag, borderLeftWidth: 5 } : null]}>
      <View style={styles.cardHead}>
        <ExerciseGlyph exercise={exercise} />
        <Pressable accessibilityRole="button" accessibilityLabel={t.progress.open(exercise.name)} style={({ pressed }) => [{ flex: 1, gap: 2, minHeight: minTouchTarget, justifyContent: 'center' }, pressed && { opacity: 0.7 }]}
          onPress={() => router.push({ pathname: '/workout/exercise', params: { id: ex.exerciseId } })}>
          {tag ? <Text variant="caption" style={{ color: tag, fontWeight: '700' }}>{t.supersetTag(ex.superset!)}</Text> : null}
          <Text variant="headline" color="accent" numberOfLines={2}>{exercise.name}</Text>
          <Text variant="footnote" color="textSecondary">{t.equipment[exercise.equipment]}</Text>
        </Pressable>
        <IconButton icon="more-horizontal" label={t.menu(exercise.name)} onPress={() => onMenu({ kind: 'exercise', key: ex.key })} />
      </View>

      <View style={styles.pills}>
        <Pill icon="clock" label={t.restChip(restLabel(ex.restSec))} on={ex.restSec > 0} onPress={() => onMenu({ kind: 'rest', key: ex.key })} />
        <Pill icon="edit-3" label={t.note} on={noteOpen} onPress={() => setNoteOpen((o) => !o)} />
      </View>
      {step && untouched ? (
        <NextStepCard compact step={step} onUse={() => workoutStore.update((c) => fillSets(c, ex.key, step.kg, step.reps, step.last))} />
      ) : null}
      {noteOpen ? (
        <TextInput
          value={ex.note} onChangeText={(v) => workoutStore.update((c) => setNote(c, ex.key, v))} placeholder={t.notePlaceholder} placeholderTextColor={color.textTertiary}
          accessibilityLabel={t.noteLabel(exercise.name)} multiline maxLength={280}
          style={[styles.note, { color: color.text, borderColor: color.divider, backgroundColor: color.bg }]}
        />
      ) : null}

      <View style={styles.tableHead} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Text variant="caption" color="textSecondary" style={[styles.colSet, styles.center]}>{t.cols.set.toUpperCase()}</Text>
        <Text variant="caption" color="textSecondary" style={styles.colPrev}>{t.cols.previous.toUpperCase()}</Text>
        <Text variant="caption" color="textSecondary" style={[styles.colNum, styles.center]}>{(bodyweight ? t.cols.addedKg : t.cols.kg).toUpperCase()}</Text>
        <Text variant="caption" color="textSecondary" style={[styles.colNum, styles.center]}>{t.cols.reps.toUpperCase()}</Text>
        <View style={styles.colTick}><Icon name="check" size="sm" color="textSecondary" /></View>
      </View>
      {ex.sets.map((s, i) => (
        <SetRow key={s.id} n={i + 1} set={s} prev={prev[i]} record={records.has(s.id)}
          onChange={(patch) => workoutStore.update((c) => updateSet(c, ex.key, s.id, patch))}
          onTick={() => onTick(ex, s, prev[i])}
          onMenu={() => onMenu({ kind: 'set', key: ex.key, setId: s.id, n: i + 1 })} />
      ))}
      <View style={styles.addSet}>
        <Button label={t.addSet} icon="plus" size="sm" variant="secondary" onPress={() => workoutStore.update((c) => addSet(c, ex.key, makeId))} />
      </View>
    </View>
  );
});

function Pill({ icon, label, on, onPress }: { icon: 'clock' | 'edit-3'; label: string; on: boolean; onPress: () => void }) {
  const { color } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [styles.pill, { backgroundColor: on ? color.accentSubtle : color.surfaceMuted }, pressed && { opacity: 0.7 }]}>
      <Icon name={icon} size="sm" color={on ? 'accent' : 'textSecondary'} />
      <Text variant="footnote" color={on ? 'text' : 'textSecondary'} style={{ fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

function SetRow({ n, set, prev, record, onChange, onTick, onMenu }: {
  n: number; set: LiveSet; prev: DoneSet | undefined; record: boolean;
  onChange: (p: Partial<Pick<LiveSet, 'kg' | 'reps'>>) => void; onTick: () => void; onMenu: () => void;
}) {
  const { color } = useTheme();
  const prevText = prev ? t.previous(formatKg(prev.kg), prev.reps) : t.previousNone;
  const input = [styles.input, { color: color.text, backgroundColor: set.done ? 'transparent' : color.surfaceMuted }];
  return (
    <View style={[styles.row, set.done && { backgroundColor: color.successSubtle }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={record ? `${t.setActions(n)}. ${t.record}` : t.setActions(n)} onPress={() => { tap(); onMenu(); }}
        style={({ pressed }) => [styles.colSet, styles.setNo, { backgroundColor: record ? color.celebrateSubtle : set.done ? 'transparent' : color.surfaceMuted }, pressed && { opacity: 0.6 }]}>
        {record ? <TrophyMark /> : <Text variant="headline" style={styles.num}>{n}</Text>}
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={prev ? `${t.useprevious(n)}: ${prevText}` : `${t.cols.previous}: ${t.previousNone}`} disabled={!prev || set.done}
        onPress={() => { if (prev) { tap(); onChange({ kg: formatKg(prev.kg), reps: String(prev.reps) }); } }} style={[styles.colPrev, styles.prev]}>
        <Text variant="callout" color="textTertiary" numberOfLines={1} style={styles.num}>{prevText}</Text>
      </Pressable>
      <View style={styles.colNum}>
        <TextInput value={set.kg} onChangeText={(v) => onChange({ kg: v.replace(/[^0-9.,]/g, '').slice(0, 7) })} placeholder={prev ? formatKg(prev.kg) : '–'}
          placeholderTextColor={color.textTertiary} keyboardType="decimal-pad" inputMode="decimal" accessibilityLabel={t.weightLabel(n)}
          selectTextOnFocus style={input} />
      </View>
      <View style={styles.colNum}>
        <TextInput value={set.reps} onChangeText={(v) => onChange({ reps: v.replace(/[^0-9]/g, '').slice(0, 4) })} placeholder={prev ? String(prev.reps) : '–'}
          placeholderTextColor={color.textTertiary} keyboardType="number-pad" inputMode="numeric" accessibilityLabel={t.repsLabel(n)}
          selectTextOnFocus style={input} />
      </View>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: set.done }} accessibilityLabel={t.tick(n)} onPress={() => { tap(); onTick(); }}
        style={({ pressed }) => [styles.colTick, styles.tick, { backgroundColor: set.done ? color.success : color.surfaceMuted }, pressed && { opacity: 0.7 }]}>
        <Icon name="check" size="md" color={set.done ? color.surface : 'textTertiary'} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: layout.screenMargin, paddingBottom: space[3], gap: space[3], borderBottomWidth: StyleSheet.hairlineWidth, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  bodyBtn: { width: minTouchTarget, height: minTouchTarget, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', gap: space[3] },
  num: { fontVariant: ['tabular-nums'] },
  scroll: { padding: layout.screenMargin, gap: space[4], width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  liveRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[2] },
  covered: { flexDirection: 'row', alignItems: 'center', gap: space[2], padding: space[3], borderRadius: radius.lg },
  card: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, paddingTop: space[3], paddingBottom: space[4], gap: space[2], overflow: 'hidden' },
  addSet: { paddingHorizontal: space[3], paddingTop: space[1] },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[3] },
  pills: { flexDirection: 'row', gap: space[2], paddingHorizontal: space[3], flexWrap: 'wrap' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: space[1], paddingHorizontal: space[3], minHeight: minTouchTarget, borderRadius: radius.md },
  note: { marginHorizontal: space[3], borderWidth: 1, borderRadius: radius.md, padding: space[3], minHeight: minTouchTarget, fontSize: 15 },
  tableHead: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[3], marginTop: space[1] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[3], paddingVertical: 4 },
  colSet: { width: minTouchTarget },
  colPrev: { flex: 1.4, minWidth: 0 },
  colNum: { flex: 1, minWidth: 0 },
  colTick: { width: minTouchTarget, alignItems: 'center' },
  center: { textAlign: 'center' },
  setNo: { height: minTouchTarget, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  prev: { minHeight: minTouchTarget, justifyContent: 'center' },
  input: { height: minTouchTarget, borderRadius: radius.md, textAlign: 'center', ...typeStyle('headline'), paddingHorizontal: 4, fontVariant: ['tabular-nums'] },
  tick: { height: minTouchTarget, borderRadius: radius.md, justifyContent: 'center' },
  reorderRow: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingVertical: space[1], borderBottomWidth: StyleSheet.hairlineWidth },
  rest: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: space[3], paddingHorizontal: layout.screenMargin },
  restInner: { flexDirection: 'row', alignItems: 'center', gap: space[2], width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  restBtn: { minWidth: minTouchTarget, height: minTouchTarget, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space[2] },
});
