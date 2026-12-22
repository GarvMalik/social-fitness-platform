import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import { Text } from '@/components/Text';
import { IconButton } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ExerciseGlyph, NextStepCard, TrophyMark, exerciseSubtitle, setText } from '@/components/WorkoutParts';
import { closeModal } from '@/lib/nav';
import { tap } from '@/lib/haptics';
import { shortDate } from '@/lib/format';
import { useWorkoutData } from '@/lib/useWorkoutData';
import { BodyMap } from '@/components/BodyMap';
import { exerciseFocus, type Anatomy } from '@/data/anatomy';
import { findExercise } from '@/data/exercises';
import { chartPoints, exerciseBests, exerciseSessions, nextStep, trend, type Session } from '@/data/progress';
import { copy } from '@/copy/en';
import { layout, minTouchTarget, radius, space, useTheme } from '@/theme';

const t = copy.workout;
const p = t.progress;
type Metric = 'e1rm' | 'heaviest' | 'volume' | 'reps';
const TREND_WEEKS = 8;

const kgText = (v: number) => t.kg(Math.round(v));

/**
 * One exercise over time: a small chart (best set, heaviest weight or volume; reps for bodyweight work), personal
 * bests, the next step, and every session. Read-only and private: it is built from your own history only.
 */
export default function ExerciseProgress() {
  const { id = '' } = useLocalSearchParams<{ id?: string }>();
  const insets = useSafeAreaInsets();
  const { color } = useTheme();
  const { history, custom, loading } = useWorkoutData();
  const exercise = findExercise(id, custom);
  const focus = useMemo(() => exerciseFocus(exercise), [exercise]);
  const sessions = useMemo(() => exerciseSessions(history, id), [history, id]);
  const loaded = sessions.some((s) => s.heaviest > 0);
  const metrics: Metric[] = loaded ? ['e1rm', 'heaviest', 'volume'] : ['reps'];
  const [picked, setMetric] = useState<Metric>('e1rm');
  const metric = metrics.includes(picked) ? picked : metrics[0]!;
  const bests = exerciseBests(sessions);
  const step = nextStep(sessions, exercise.equipment);
  const tr = loaded ? trend(sessions, TREND_WEEKS * 7) : null;

  return (
    <View style={[styles.root, { backgroundColor: color.bg, paddingTop: space[3] }]}>
      <View style={styles.head}>
        <IconButton icon="x" label={copy.common.close} tone="filled" onPress={closeModal} />
        <ExerciseGlyph exercise={exercise} />
        <View style={{ flex: 1 }}>
          <Text variant="headline" numberOfLines={2} accessibilityRole="header">{exercise.name}</Text>
          <Text variant="footnote" color="textSecondary" numberOfLines={1}>{exerciseSubtitle(exercise)}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + space[8] }]}>
        <View style={{ gap: space[3] }}>
          <BodyMap focus={focus} size={240} />
          <Text variant="caption" color="textTertiary" align="center">{copy.game.body.focusLegend}</Text>
          <Tags list={focus.primary} strong />
          {focus.secondary.length ? <Tags list={focus.secondary} /> : null}
        </View>

      {sessions.length === 0 ? (
        loading ? null : <EmptyState title={p.emptyTitle} body={p.emptyBody} art="think" />
      ) : (
        <>
          <View style={[styles.panel, { backgroundColor: color.surface, borderColor: color.divider }]}>
            {metrics.length > 1 ? (
              <View style={styles.tabs} accessibilityRole="tablist">
                {metrics.map((m) => (
                  <Pressable key={m} accessibilityRole="tab" accessibilityState={{ selected: m === metric }} accessibilityLabel={`${p.metric[m]}: ${p.metricHelp[m]}`}
                    onPress={() => { tap(); setMetric(m); }}
                    style={[styles.tab, { backgroundColor: m === metric ? color.accentSubtle : 'transparent', borderColor: m === metric ? color.accent : color.divider }]}>
                    <Text variant="footnote" color={m === metric ? 'text' : 'textSecondary'} style={{ fontWeight: '700' }}>{p.metric[m]}</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
            <Text variant="footnote" color="textSecondary">{p.metricHelp[metric]}</Text>
            <Chart sessions={sessions} metric={metric} />
            {tr ? (
              <Text variant="callout" color={tr.change > 0 ? 'success' : 'textSecondary'} style={{ fontWeight: '600' }}>
                {tr.change > 0.4 ? p.trendUp(t.kg(Math.round(tr.change * 10) / 10), TREND_WEEKS) : tr.change < -0.4 ? p.trendDown(TREND_WEEKS) : p.trendFlat(TREND_WEEKS)}
              </Text>
            ) : null}
          </View>

          {step ? <NextStepCard step={step} /> : null}

          <View style={{ gap: space[2] }}>
            <Text variant="eyebrow" color="textTertiary" accessibilityRole="header">{`${p.bests} · ${p.sessions(bests.sessions)}`}</Text>
            <View style={styles.grid}>
              {loaded && bests.e1rm ? <Best label={p.best.e1rm} value={kgText(bests.e1rm.e1rm)} sub={`${setText(bests.e1rm.best)} · ${shortDate(bests.e1rm.startedAt)}`} /> : null}
              {loaded && bests.heaviest ? <Best label={p.best.heaviest} value={kgText(bests.heaviest.heaviest)} sub={shortDate(bests.heaviest.startedAt)} /> : null}
              {bests.mostReps ? <Best label={p.best.mostReps} value={String(Math.max(...bests.mostReps.sets.map((s) => s.reps)))} sub={shortDate(bests.mostReps.startedAt)} /> : null}
              {loaded && bests.volume ? <Best label={p.best.volume} value={kgText(bests.volume.volume)} sub={shortDate(bests.volume.startedAt)} /> : null}
            </View>
          </View>

          <View style={{ gap: space[2] }}>
            <Text variant="eyebrow" color="textTertiary" accessibilityRole="header">{p.history}</Text>
            {[...sessions].reverse().map((s) => <SessionRow key={s.workoutId} s={s} record={s === bests.e1rm && loaded} />)}
          </View>
        </>
      )}
      </ScrollView>
    </View>
  );
}

function Tags({ list, strong }: { list: readonly Anatomy[]; strong?: boolean }) {
  const { color } = useTheme();
  return (
    <View style={styles.tags} accessibilityLabel={`${strong ? copy.game.body.main : copy.game.body.also}: ${list.map((a) => copy.game.anatomy[a]).join(', ')}`}>
      {list.map((a) => (
        <View key={a} style={[styles.tag, { backgroundColor: strong ? color.accent : color.accentSubtle }]}>
          <Text variant="footnote" style={{ color: strong ? color.onAccent : color.text, fontWeight: '600' }}>{copy.game.anatomy[a]}</Text>
        </View>
      ))}
    </View>
  );
}

const value = (m: Metric) => (s: Session) => (m === 'e1rm' ? s.e1rm : m === 'heaviest' ? s.heaviest : m === 'volume' ? s.volume : s.reps);
const label = (m: Metric, v: number) => (m === 'reps' ? String(v) : kgText(v));

function Chart({ sessions, metric }: { sessions: readonly Session[]; metric: Metric }) {
  const { color } = useTheme();
  const [width, setWidth] = useState(0);
  const pts = chartPoints(sessions, value(metric));
  const H = 140, PAD = 10;
  if (pts.length === 0) return null;
  if (pts.length === 1) return <Text variant="callout" color="textSecondary" style={{ paddingVertical: space[3] }}>{p.oneSession}</Text>;
  const vs = pts.map((x) => x.v);
  const lo = Math.min(...vs), hi = Math.max(...vs);
  const xy = (x: number, y: number) => [PAD + x * (width - PAD * 2), PAD + (1 - y) * (H - PAD * 2)] as const;
  const dated = sessions.filter((s) => value(metric)(s) > 0);
  const first = dated[0]!, last = dated[dated.length - 1]!;
  const a11y = p.chartLabel(p.metric[metric], shortDate(first.startedAt), shortDate(last.startedAt), label(metric, value(metric)(first)), label(metric, value(metric)(last)));
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={a11y} style={{ gap: space[1] }}>
      <View style={styles.axis}>
        <Text variant="caption" color="textTertiary">{label(metric, hi)}</Text>
      </View>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height: H }}>
        {width > 0 ? (
          <Svg width={width} height={H}>
            <Line x1={PAD} x2={width - PAD} y1={H - PAD} y2={H - PAD} stroke={color.divider} strokeWidth={1} />
            <Line x1={PAD} x2={width - PAD} y1={PAD} y2={PAD} stroke={color.divider} strokeWidth={1} strokeDasharray="4 4" />
            {pts.length > 1 ? <Polyline points={pts.map((q) => xy(q.x, q.y).join(',')).join(' ')} fill="none" stroke={color.accent} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" /> : null}
            {pts.map((q, i) => {
              const [cx, cy] = xy(q.x, q.y);
              const top = q.v === hi;
              return <Circle key={i} cx={cx} cy={cy} r={top ? 6 : 4} fill={top ? color.celebrate : color.surface} stroke={top ? color.celebrate : color.accent} strokeWidth={2} />;
            })}
          </Svg>
        ) : null}
      </View>
      <View style={styles.axis}>
        <Text variant="caption" color="textTertiary">{label(metric, lo)}</Text>
      </View>
      <View style={styles.axis}>
        <Text variant="caption" color="textTertiary">{shortDate(first.startedAt)}</Text>
        <Text variant="caption" color="textTertiary">{shortDate(last.startedAt)}</Text>
      </View>
    </View>
  );
}

function Best({ label: l, value: v, sub }: { label: string; value: string; sub: string }) {
  const { color } = useTheme();
  return (
    <View style={[styles.best, { backgroundColor: color.surface, borderColor: color.divider }]} accessible accessibilityLabel={`${l}: ${v}, ${sub}`}>
      <Text variant="caption" color="textSecondary">{l}</Text>
      <Text variant="title2" style={{ fontVariant: ['tabular-nums'] }}>{v}</Text>
      <Text variant="caption" color="textTertiary" numberOfLines={1}>{sub}</Text>
    </View>
  );
}

function SessionRow({ s, record }: { s: Session; record: boolean }) {
  const { color } = useTheme();
  const sets = s.sets.map(setText).join(', ');
  return (
    <View style={[styles.session, { borderBottomColor: color.divider }]} accessible accessibilityLabel={`${shortDate(s.startedAt)}: ${sets}${record ? `. ${t.record}` : ''}`}>
      <View style={{ width: 64 }}>
        <Text variant="footnote" style={{ fontWeight: '700' }}>{shortDate(s.startedAt)}</Text>
      </View>
      <Text variant="footnote" color="textSecondary" style={{ flex: 1 }}>{sets}</Text>
      {record ? <TrophyMark size={18} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2], justifyContent: 'center' },
  tag: { paddingHorizontal: space[3], paddingVertical: space[1], borderRadius: radius.full },
  root: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: layout.screenMargin, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  scroll: { padding: layout.screenMargin, gap: space[5], width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  panel: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, padding: space[4], gap: space[2] },
  tabs: { flexDirection: 'row', gap: space[2] },
  tab: { flex: 1, minHeight: minTouchTarget, borderRadius: radius.full, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space[2] },
  axis: { flexDirection: 'row', justifyContent: 'space-between' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  best: { flexBasis: '48%', flexGrow: 1, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: space[3], gap: 2 },
  session: { flexDirection: 'row', alignItems: 'flex-start', gap: space[3], paddingVertical: space[3], borderBottomWidth: StyleSheet.hairlineWidth, minHeight: minTouchTarget },
});
