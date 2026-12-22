import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button, IconButton } from '@/components/Button';
import { Stepper } from '@/components/Controls';
import { TextField } from '@/components/TextField';
import { RowGroup, Section, SwitchRow } from '@/components/Section';
import { InlineError, useToast } from '@/components/Feedback';
import { BodyMap } from '@/components/BodyMap';
import { PointsBreakdownView } from '@/components/GameParts';
import { useApi } from '@/lib/auth';
import { router } from 'expo-router';
import { closeModal, leaveModalsTo } from '@/lib/nav';
import { errorMessage } from '@/lib/errors';
import { success } from '@/lib/haptics';
import { draft } from '@/lib/checkInDraft';
import { useGameUi, writePrefs } from '@/lib/prefs';
import { useRoutines, useWorkoutData } from '@/lib/useWorkoutData';
import { workoutOutbox } from '@/lib/workoutOutbox';
import { isNetworkError } from '@/data/outbox';
import { routineFromWorkout } from '@/data/routines';
import { useWorkout, workoutStore } from '@/lib/workoutStore';
import { useQuery } from '@/data/query';
import { pointsFor } from '@/data/game';
import { doneSetCount, durationMinutes, toInput, workoutMuscles, workoutRecordCount, workoutVolume } from '@/data/workout';
import { copy } from '@/copy/en';
import { radius, space, useTheme } from '@/theme';

const t = copy.workout;
const s = t.save;
/** The database accepts check-ins from the last 48 hours; a workout left open longer is saved as starting within that. */
const MAX_AGE_MS = 47 * 3_600_000;

/**
 * Finish: a title, the length (prefilled from the timer, easy to fix), a note and sharing, then it's saved as a
 * normal gym check-in, so it counts for the group exactly like any other session. Lands on the check-in done screen.
 */
export default function FinishWorkout() {
  const api = useApi();
  const { color } = useTheme();
  const ui = useGameUi();
  const w = useWorkout(api.userId);
  const { custom, history } = useWorkoutData();
  const groups = useQuery(() => api.listGroups(), [api]);
  const [title, setTitle] = useState(() => w?.title || s.defaultTitle());
  const [minutes, setMinutes] = useState(() => (w ? Math.min(300, durationMinutes(w.startedAt)) : 45));
  const [note, setNote] = useState('');
  const [shared, setShared] = useState(true);
  const [sharePublic, setSharePublic] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [asRoutine, setAsRoutine] = useState<boolean | null>(null);
  const { routines } = useRoutines();
  const toast = useToast();

  if (!w) return <Screen><Button label={copy.common.close} onPress={closeModal} /></Screen>;

  const done = doneSetCount(w);
  const unticked = w.exercises.reduce((n, e) => n + e.sets.filter((x) => !x.done).length, 0);
  const exercises = w.exercises.filter((e) => e.sets.some((x) => x.done)).length;
  const muscles = workoutMuscles(w, custom);
  const inPublic = (groups.data ?? []).some((g) => g.visibility === 'public');
  const minMinutes = Math.max(0, ...(groups.data ?? []).map((g) => g.season?.min_minutes ?? 0));
  // Routine: offer to save this plan, or to update the routine it came from when the plan changed.
  const base = w.routineId ? routines.find((r) => r.id === w.routineId && !r.owner) : undefined;
  const plan = routineFromWorkout(w, custom);
  const shape = (list: { exerciseId: string; sets: number }[]) => list.map((e) => `${e.exerciseId}×${e.sets}`).join('|');
  const offerRoutine = plan.length > 0 && (!base || shape(base.exercises) !== shape(plan));
  const keepRoutine = offerRoutine && (asRoutine ?? !!base);

  const saveRoutine = async () => {
    if (!keepRoutine) return;
    const name = base?.name ?? (title.trim() || s.defaultTitle());
    try {
      await api.saveRoutine({ id: base?.id ?? null, name, exercises: plan, shared: base?.shared ?? false });
      toast({ message: s.routineSaved(name), icon: 'check' });
    } catch {
      toast({ message: s.routineFailed, icon: 'info' });
    }
  };

  const submit = async () => {
    setBusy(true); setError(null);
    const startedAt = new Date(Math.max(Date.parse(w.startedAt), Date.now() - MAX_AGE_MS));
    const input = toInput(w, custom, { title, startedAt, durationMin: minutes, note, visibility: shared ? 'group' : 'private', sharePublic: shared && sharePublic && inPublic });
    try {
      const before = groups.data ?? (await api.listGroups());
      const outcome = await api.saveWorkout(input);
      await saveRoutine();
      workoutStore.clear();
      writePrefs({ lastActivity: 'gym', lastDuration: minutes });
      success();
      const records = workoutRecordCount(w, history);
      draft.set({ outcome, before, photoUri: null, share: { volumeKg: workoutVolume(w) || null, records: records || null, title: title.trim() || null } });
      leaveModalsTo('/check-in-done');
    } catch (e) {
      if (!isNetworkError(e)) { setError(errorMessage(e)); return; }
      // Offline: nothing is lost. The workout waits on this phone and checks in by itself later (same client key,
      // so it can never count twice).
      workoutOutbox.add(api.userId, input);
      workoutStore.clear();
      writePrefs({ lastActivity: 'gym', lastDuration: minutes });
      toast({ message: s.queued, icon: 'upload-cloud' });
      if (router.canDismiss()) router.dismissAll(); else router.replace('/');
    } finally { setBusy(false); }
  };

  return (
    <Screen edges={['bottom']} gap={space[5]} footer={<>
      <Button label={busy ? s.saving : s.submit} icon="check" onPress={submit} loading={busy} disabled={done === 0} />
      <Button label={s.keepGoing} variant="quiet" onPress={closeModal} />
    </>}>
      <View style={styles.head}>
        <IconButton icon="arrow-left" label={s.keepGoing} tone="filled" onPress={closeModal} />
        <Text variant="title2" style={{ flex: 1 }} align="center">{s.title}</Text>
        <View style={{ width: 44 }} />
      </View>
      <InlineError message={error} />
      <Text variant={done === 0 ? 'body' : 'headline'} color={done === 0 ? 'textSecondary' : 'text'}>{done === 0 ? s.nothingDone : `${s.exercises(exercises)} · ${t.distribution.sets(done)} · ${t.kg(workoutVolume(w))}`}</Text>

      <View style={[styles.summary, { backgroundColor: color.surface, borderColor: color.divider }]}>
        <BodyMap selected={muscles} size={120} />
        {unticked > 0 && done > 0 ? <Text variant="footnote" color="textSecondary" align="center">{s.unticked(unticked)}</Text> : null}
      </View>

      <TextField label={s.name} value={title} onChangeText={setTitle} maxLength={60} />
      <Section eyebrow={s.duration}>
        <Stepper value={minutes} min={1} max={300} step={5} onChange={(v) => setMinutes(Math.max(1, Math.min(300, v)))} label={s.duration} format={s.minutes} />
        {minMinutes > 0 && minutes < minMinutes ? <Text variant="footnote" color="textSecondary" accessibilityLiveRegion="polite">{s.shortWarning(minMinutes)}</Text> : null}
      </Section>
      {ui.points && shared && done > 0 ? <PointsBreakdownView points={pointsFor(minutes, muscles, 'gym')} compact /> : null}
      <TextField label={s.note} placeholder={s.notePlaceholder} value={note} onChangeText={setNote} maxLength={280} multiline style={{ minHeight: 88, textAlignVertical: 'top' }} />
      <RowGroup>
        <SwitchRow title={copy.checkIn.visibility} subtitle={copy.checkIn.visibilityHelp} value={shared} onValueChange={setShared} />
        {shared && inPublic ? <SwitchRow title={copy.checkIn.sharePublic} subtitle={copy.checkIn.sharePublicHelp} value={sharePublic} onValueChange={setSharePublic} /> : null}
      </RowGroup>
      {offerRoutine ? (
        <RowGroup>
          <SwitchRow title={base ? s.updateRoutine(base.name) : s.asRoutine} subtitle={base ? s.updateRoutineHelp : s.asRoutineHelp} value={keepRoutine} onValueChange={setAsRoutine} />
        </RowGroup>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  summary: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, padding: space[4], gap: space[3], alignItems: 'center' },
});
