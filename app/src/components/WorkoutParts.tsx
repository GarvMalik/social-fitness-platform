import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MUSCLES, type Muscle } from '@/data/game';
import { findExercise, type Equipment, type Exercise } from '@/data/exercises';
import { currentExercise, formatClock, formatElapsed } from '@/data/workout';
import { useApi } from '@/lib/auth';
import { tap } from '@/lib/haptics';
import { useReducedMotion } from '@/lib/motion';
import { knownCustom, useWorkoutData } from '@/lib/useWorkoutData';
import { useNow, useWorkout } from '@/lib/workoutStore';
import { syncOutbox, useOutbox } from '@/lib/workoutOutbox';
import type { Gap } from '@/data/routines';
import { exerciseBests, exerciseSessions, loggedExercises, type NextStep } from '@/data/progress';
import { formatKg, type DoneSet } from '@/data/workout';
import { copy } from '@/copy/en';
import { memberColor, minTouchTarget, radius, space, useTheme } from '@/theme';
import { BodyMap } from './BodyMap';
import { Card } from './Card';
import { Icon } from './Icon';
import { Panda, useMascot } from './Panda';
import { Text } from './Text';

const t = copy.workout;

type Glyph = ComponentProps<typeof MaterialCommunityIcons>['name'];
const EQUIPMENT_GLYPH: Record<Equipment, Glyph> = {
  barbell: 'weight-lifter', dumbbell: 'dumbbell', cable: 'cable-data', machine: 'seat-recline-normal',
  bodyweight: 'human-handsup', band: 'gesture', kettlebell: 'kettlebell', other: 'shape-outline',
};
/** Each body area gets one of the member colours, so the library reads by area at a glance. */
const MUSCLE_TINT: Record<Muscle, number> = { back: 0, chest: 1, shoulders: 2, legs: 3, arms: 4, glutes: 5, core: 6, cardio: 7 };

/** Equipment glyph on a tile tinted by the main body area. Decorative: the name next to it carries the meaning. */
export function ExerciseGlyph({ exercise, size = 44 }: { exercise: Pick<Exercise, 'equipment' | 'primary'>; size?: number }) {
  const { memberColors } = useTheme();
  const tint = memberColor(memberColors, MUSCLE_TINT[exercise.primary[0] ?? 'core']);
  return (
    <View aria-hidden style={[styles.glyph, { width: size, height: size, borderRadius: size * 0.3, backgroundColor: `${tint}22` }]}>
      <MaterialCommunityIcons name={EQUIPMENT_GLYPH[exercise.equipment]} size={size * 0.55} color={tint} />
    </View>
  );
}

/** "Barbell · Chest, Arms" */
export function exerciseSubtitle(e: Exercise): string {
  return [t.equipment[e.equipment], e.primary.map((m) => copy.game.muscle[m]).join(', ')].filter(Boolean).join(' · ');
}

/** A bottom sheet with free content and a Done button. */
export function SheetModal({ visible, title, subtitle, onClose, children }: { visible: boolean; title: string; subtitle?: string; onClose: () => void; children: ReactNode }) {
  const { color } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable accessibilityRole="button" accessibilityLabel={copy.common.close} onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: color.scrim }]} />
      <View style={styles.sheetWrap} pointerEvents="box-none">
        <View accessibilityViewIsModal style={[styles.sheet, { backgroundColor: color.surface, paddingBottom: insets.bottom + space[3] }]}>
          <View style={[styles.grabber, { backgroundColor: color.divider }]} />
          <View style={{ gap: 2 }}>
            <Text variant="title2" accessibilityRole="header">{title}</Text>
            {subtitle ? <Text variant="footnote" color="textSecondary">{subtitle}</Text> : null}
          </View>
          <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: space[3] }}>{children}</ScrollView>
          <Pressable accessibilityRole="button" onPress={() => { tap(); onClose(); }} style={({ pressed }) => [styles.sheetDone, { borderColor: color.divider }, pressed && { backgroundColor: color.surfaceMuted }]}>
            <Text variant="headline" color="accent" align="center" style={{ flex: 1 }}>{t.done}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

/** Completed sets per body area: the body map as a heat map, then one bar per area. */
export function MuscleDistribution({ counts }: { counts: Partial<Record<Muscle, number>> }) {
  const { color } = useTheme();
  const rows = MUSCLES.filter((m) => (counts[m] ?? 0) > 0).sort((a, b) => (counts[b] ?? 0) - (counts[a] ?? 0));
  const max = Math.max(1, ...rows.map((m) => counts[m] ?? 0));
  return (
    <View style={{ gap: space[4] }}>
      <BodyMap heat={counts} size={150} />
      {rows.length === 0 ? <Text color="textSecondary" align="center">{t.distribution.empty}</Text> : (
        <View style={{ gap: space[2] }}>
          {rows.map((m) => {
            const n = counts[m] ?? 0;
            return (
              <View key={m} style={styles.barRow} accessible accessibilityLabel={`${copy.game.muscle[m]}: ${t.distribution.sets(n)}`}>
                <Text variant="callout" style={styles.barLabel} numberOfLines={1}>{copy.game.muscle[m]}</Text>
                <View style={[styles.barTrack, { backgroundColor: color.track }]}>
                  <View style={[styles.barFill, { width: `${(n / max) * 100}%`, backgroundColor: color.accent }]} />
                </View>
                <Text variant="callout" style={styles.barValue}>{n}</Text>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

/** Ticks on its own, so the rest of the screen doesn't re-render every second. */
export function Elapsed({ startedAt, variant = 'headline', color = 'accent' }: { startedAt: string; variant?: 'headline' | 'callout' | 'footnote'; color?: 'accent' | 'text' | 'textSecondary' | 'onAccent' }) {
  const now = useNow(true);
  return <Text variant={variant} color={color} style={{ fontVariant: ['tabular-nums'] }}>{formatElapsed(now - Date.parse(startedAt))}</Text>;
}

/** Rest countdown with a thin bar; the text is what screen readers get. */
export function RestCountdown({ endsAt, total, compact }: { endsAt: number; total: number; compact?: boolean }) {
  const { color } = useTheme();
  const now = useNow(true, 250);
  const left = Math.max(0, (endsAt - now) / 1000);
  return (
    <View style={{ gap: space[1], flex: 1 }}>
      <Text variant={compact ? 'footnote' : 'headline'} color={compact ? 'textSecondary' : 'text'} style={{ fontVariant: ['tabular-nums'] }}>{t.restLeft(formatClock(left))}</Text>
      {compact ? null : (
        <View style={[styles.restTrack, { backgroundColor: color.track }]}>
          <View style={[styles.restFill, { width: `${Math.min(100, (left / Math.max(1, total)) * 100)}%`, backgroundColor: color.accent }]} />
        </View>
      )}
    </View>
  );
}

/**
 * The minimised workout, just above the tab bar: elapsed time and the exercise you're on (or the rest left).
 * Tapping it opens the workout again. Nothing here can discard it.
 */
export function WorkoutMiniBar() {
  const api = useApi();
  const w = useWorkout(api.userId);
  const { color } = useTheme();
  if (!w) return null;
  const cur = currentExercise(w);
  const name = cur ? findExercise(cur.exerciseId, knownCustom).name : t.emptyTitle;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={`${t.inProgress}. ${name}`} accessibilityHint={t.openHint}
      onPress={() => { tap(); router.push('/workout'); }}
      style={({ pressed }) => [styles.mini, { backgroundColor: color.surface, borderColor: color.divider }, pressed && { opacity: 0.85 }]}
    >
      <View style={[styles.miniIcon, { backgroundColor: color.accentSubtle }]}><Icon name="chevron-up" size="md" color="accent" /></View>
      <View style={{ flex: 1, gap: 1 }}>
        <View style={styles.miniTop}>
          <View style={[styles.live, { backgroundColor: color.success }]} />
          <Text variant="footnote" style={{ fontWeight: '700' }}>{t.title}</Text>
          <Elapsed startedAt={w.startedAt} variant="footnote" color="textSecondary" />
        </View>
        {w.rest ? <RestCountdown endsAt={w.rest.endsAt} total={w.rest.total} compact /> : <Text variant="footnote" color="textSecondary" numberOfLines={1}>{name}</Text>}
      </View>
    </Pressable>
  );
}

/** Home's way in: start a workout, or get back to the one running. */
/** Opens the workout you have going, or the start screen (empty workout, routines). `replace` from another modal. */
export function StartWorkoutCard({ replace = false }: { replace?: boolean }) {
  const api = useApi();
  const w = useWorkout(api.userId);
  const { color } = useTheme();
  const onStart = () => {
    const href = w ? '/workout' : '/workout/start';
    if (replace) router.replace(href); else router.push(href);
  };
  return (
    <Card onPress={onStart} accessibilityLabel={w ? t.resume : `${t.start}. ${t.startBody}`} style={styles.startCard}>
      <View style={[styles.startIcon, { backgroundColor: color.accent }]}>
        <MaterialCommunityIcons name="dumbbell" size={24} color={color.onAccent} aria-hidden />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="headline">{w ? t.resume : t.start}</Text>
        {w ? <Elapsed startedAt={w.startedAt} variant="footnote" color="textSecondary" /> : <Text variant="footnote" color="textSecondary">{t.startBody}</Text>}
      </View>
      <Icon name="chevron-right" size="md" color="textTertiary" />
    </Card>
  );
}

/**
 * "Your group still needs …": the body areas nobody in a Full body group has trained yet this week. Framed as an
 * invitation (one set fills it), never as someone's fault; hidden in calm mode by the caller's hook.
 */
export function GapCard({ gap, missing = gap.missing, onPress }: { gap: Gap; missing?: readonly Muscle[]; onPress: () => void }) {
  const { color, memberColors } = useTheme();
  const g = copy.workout.gap;
  const names = missing.map((m) => copy.game.muscle[m]);
  return (
    <Card onPress={onPress} tone="accent" accessibilityLabel={`${g.label(names, gap.groupName)}. ${g.body(names, gap.groupName)}`} accessibilityHint={g.pickerTitle}>
      <View style={styles.gapRow}>
        <View style={[styles.gapIcon, { backgroundColor: color.accent }]}>
          <MaterialCommunityIcons name="puzzle-outline" size={22} color={color.onAccent} aria-hidden />
        </View>
        <View style={{ flex: 1, gap: space[2] }}>
          <Text variant="headline">{g.title(gap.groupName)}</Text>
          <View style={styles.gapChips}>
            {missing.map((m) => (
              <View key={m} style={[styles.gapChip, { backgroundColor: color.surface, borderColor: memberColor(memberColors, MUSCLE_TINT[m]) }]}>
                <View style={[styles.gapDot, { backgroundColor: memberColor(memberColors, MUSCLE_TINT[m]) }]} />
                <Text variant="footnote" style={{ fontWeight: '700' }}>{copy.game.muscle[m]}</Text>
              </View>
            ))}
          </View>
          <Text variant="footnote" color="textSecondary">{g.body(names, gap.groupName)}</Text>
        </View>
        <Icon name="chevron-right" size="md" color="textTertiary" />
      </View>
    </Card>
  );
}

/** "60 kg × 8" or "12 reps" */
export const setText = (s: DoneSet) => copy.workout.progress.set(s.kg > 0 ? `${formatKg(s.kg)} kg` : '', s.reps);

/**
 * The next step for an exercise: one more rep, then a small weight step (see data/progress nextStep). A suggestion,
 * never a target you can fail. `onUse` fills the empty sets; `compact` is the one-line version inside a workout card.
 */
export function NextStepCard({ step, onUse, compact = false }: { step: NextStep; onUse?: () => void; compact?: boolean }) {
  const { color } = useTheme();
  const n = copy.workout.progress.next;
  const target = setText(step);
  const text = step.kind === 'weight' ? n.weight(target) : step.kind === 'repeat' ? n.repeat(target, Math.floor(step.daysAway / 7)) : step.kg > 0 ? n.reps(target) : n.bodyweight(target);
  return (
    <View style={[compact ? styles.stepCompact : styles.step, { backgroundColor: color.celebrateSubtle }]} accessible={!onUse} accessibilityLabel={`${n.title}. ${text}`}>
      <MaterialCommunityIcons name="stairs-up" size={compact ? 18 : 24} color={color.text} aria-hidden />
      <View style={{ flex: 1, gap: 2 }}>
        {compact ? null : <Text variant="headline">{n.title}</Text>}
        <Text variant={compact ? 'footnote' : 'callout'} style={compact ? { fontWeight: '600' } : undefined}>{text}</Text>
        {compact ? null : <Text variant="footnote" color="textSecondary">{n.last(step.last.map(setText).join(', '))}</Text>}
      </View>
      {onUse ? (
        <Pressable accessibilityRole="button" accessibilityLabel={n.useLabel(target)} onPress={() => { tap(); onUse(); }}
          style={({ pressed }) => [styles.use, { backgroundColor: color.surface }, pressed && { opacity: 0.7 }]}>
          <Text variant="footnote" style={{ fontWeight: '700' }}>{n.use}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** "Your lifts" on the You tab: exercises you log most, with your best, each opening its progress screen. */
export function YourLifts() {
  const { history, custom } = useWorkoutData();
  const { color } = useTheme();
  const [all, setAll] = useState(false);
  const p = copy.workout.progress;
  const lifts = loggedExercises(history);
  if (lifts.length === 0) return null;
  const shown = all ? lifts : lifts.slice(0, 5);
  return (
    <View style={{ gap: space[2] }}>
      <View style={styles.liftsHead}>
        <Text variant="eyebrow" color="textTertiary" accessibilityRole="header">{p.lifts}</Text>
        {lifts.length > 5 ? (
          <Pressable accessibilityRole="button" accessibilityLabel={all ? copy.common.close : p.allLifts} onPress={() => { tap(); setAll((a) => !a); }} style={styles.retry}>
            <Text variant="footnote" color="accent" style={{ fontWeight: '700' }}>{all ? copy.common.close : p.seeAll}</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={[styles.lifts, { backgroundColor: color.surface, borderColor: color.divider }]}>
        {shown.map((l, i) => {
          const x = findExercise(l.exerciseId, custom);
          const best = exerciseBests(exerciseSessions(history, l.exerciseId));
          const bestText = best.e1rm ? `${p.best.e1rm}: ${copy.workout.kg(Math.round(best.e1rm.e1rm))}` : best.mostReps ? `${p.best.mostReps}: ${Math.max(...best.mostReps.sets.map((s) => s.reps))}` : '';
          const sub = [bestText, p.sessions(l.sessions)].filter(Boolean).join(' · ');
          return (
            <Pressable key={l.exerciseId} accessibilityRole="button" accessibilityLabel={`${p.open(x.name)}. ${sub}`}
              onPress={() => router.push({ pathname: '/workout/exercise', params: { id: l.exerciseId } })}
              style={({ pressed }) => [styles.liftRow, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.divider }, pressed && { opacity: 0.75 }]}>
              <ExerciseGlyph exercise={x} size={40} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="headline" numberOfLines={1}>{x.name}</Text>
                <Text variant="footnote" color="textSecondary" numberOfLines={1}>{sub}</Text>
              </View>
              <Icon name="chevron-right" size="md" color="textTertiary" />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Workouts finished offline, waiting to check in. Reassures, and offers a manual retry. */
export function OutboxNotice() {
  const api = useApi();
  const items = useOutbox(api.userId);
  const [busy, setBusy] = useState(false);
  if (items.length === 0) return null;
  const o = copy.workout.outbox;
  const retry = async () => { setBusy(true); try { await syncOutbox(api); } finally { setBusy(false); } };
  return (
    <Card tone="muted" accessibilityLabel={`${o.waiting(items.length)}. ${o.waitingBody}`}>
      <View style={styles.gapRow}>
        <Icon name="upload-cloud" size="lg" color="textSecondary" />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="headline">{o.waiting(items.length)}</Text>
          <Text variant="footnote" color="textSecondary">{o.waitingBody}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={o.retry} accessibilityState={{ busy }} disabled={busy} onPress={() => { tap(); retry(); }}
          style={({ pressed }) => [styles.retry, pressed && { opacity: 0.7 }]}>
          <Text variant="callout" color="accent" style={{ fontWeight: '700' }}>{o.retry}</Text>
        </Pressable>
      </View>
    </Card>
  );
}

/**
 * "New best!" with Panu cheering, near the top. Short and dismisses itself. Reduced motion: a plain fade.
 * With Panu switched off, a trophy takes Panu's place. Callers skip it entirely in calm mode.
 */
export function NewBestToast({ toast, onDone }: { toast: { id: number; name: string; kg: string } | null; onDone: () => void }) {
  const { color } = useTheme();
  const insets = useSafeAreaInsets();
  const mascot = useMascot();
  const reduced = useReducedMotion();
  const [anim] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!toast) return;
    AccessibilityInfo.announceForAccessibility?.(`${t.newBest} ${t.newBestBody(toast.name, toast.kg)}`);
    const N = Platform.OS !== 'web';
    anim.setValue(0);
    const a = Animated.sequence([
      reduced ? Animated.timing(anim, { toValue: 1, duration: 150, useNativeDriver: N }) : Animated.spring(anim, { toValue: 1, friction: 6, tension: 120, useNativeDriver: N }),
      Animated.delay(2400),
      Animated.timing(anim, { toValue: 0, duration: 220, useNativeDriver: N }),
    ]);
    a.start(({ finished }) => { if (finished) onDone(); });
    return () => a.stop();
  }, [toast, reduced, anim, onDone]);
  if (!toast) return null;
  return (
    <Animated.View pointerEvents="none" style={[styles.bestWrap, { top: insets.top + space[2], opacity: anim,
      transform: reduced ? [] : [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) }, { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }] as never}>
      <View accessibilityLiveRegion="polite" style={[styles.best, { backgroundColor: color.surface, borderColor: color.celebrate, borderBottomColor: color.celebrateShade }]}>
        {mascot ? <Panda mood="cheer" size={52} interactive={false} /> : (
          <View style={[styles.trophy, { backgroundColor: color.celebrate }]}><MaterialCommunityIcons name="trophy" size={24} color={color.onCelebrate} aria-hidden /></View>
        )}
        <View style={{ flex: 1 }}>
          <Text variant="headline">{t.newBest}</Text>
          <Text variant="footnote" color="textSecondary" numberOfLines={2}>{t.newBestBody(toast.name, toast.kg)}</Text>
        </View>
      </View>
    </Animated.View>
  );
}

/** The trophy that replaces a set number when that set is a new best. */
export function TrophyMark({ size = 22 }: { size?: number }) {
  const { color, scheme } = useTheme();
  return <MaterialCommunityIcons name="trophy" size={size} color={scheme === 'dark' ? color.celebrate : color.celebrateShade} aria-hidden />;
}

const styles = StyleSheet.create({
  liftsHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  lifts: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  liftRow: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[3], paddingVertical: space[2], minHeight: minTouchTarget + 12 },
  step: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[4], borderRadius: radius.xl },
  stepCompact: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingLeft: space[3], paddingRight: space[1], paddingVertical: 2, borderRadius: radius.md, marginHorizontal: space[3], minHeight: minTouchTarget },
  use: { minHeight: 36, minWidth: minTouchTarget, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space[3] },
  gapRow: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  gapIcon: { width: 44, height: 44, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start' },
  gapChips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[1] },
  gapChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space[2], paddingVertical: 4, borderRadius: radius.full, borderWidth: 1.5 },
  gapDot: { width: 8, height: 8, borderRadius: 4 },
  retry: { minHeight: minTouchTarget, minWidth: minTouchTarget, justifyContent: 'center', paddingHorizontal: space[2] },
  glyph: { alignItems: 'center', justifyContent: 'center' },
  sheetWrap: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  sheet: { width: '100%', maxWidth: 560, maxHeight: '88%', borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: space[4], gap: space[3] },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3 },
  sheetDone: { minHeight: minTouchTarget + 4, flexDirection: 'row', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 32 },
  barLabel: { width: 84 },
  barTrack: { flex: 1, height: 14, borderRadius: 7, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 7 },
  barValue: { width: 28, textAlign: 'right', fontVariant: ['tabular-nums'], fontWeight: '700' },
  restTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  restFill: { height: '100%', borderRadius: 3 },
  mini: { flexDirection: 'row', alignItems: 'center', gap: space[3], marginHorizontal: space[3], marginBottom: space[2], paddingHorizontal: space[3], paddingVertical: space[2],
    borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, minHeight: minTouchTarget + 8, maxWidth: 560, alignSelf: 'center', width: '94%' },
  miniIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  miniTop: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  live: { width: 8, height: 8, borderRadius: 4 },
  startCard: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  startIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  bestWrap: { position: 'absolute', left: space[4], right: space[4], alignItems: 'center', zIndex: 10 },
  best: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[3], paddingVertical: space[2], borderRadius: radius.lg, borderWidth: 2, borderBottomWidth: 5, maxWidth: 520, width: '100%' },
  trophy: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
