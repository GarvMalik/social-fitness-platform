import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { memberColor, radius, space, useTheme } from '@/theme';
import { threadState, type ThreadState } from '@/data/season';
import type { GoalMode } from '@/data/game';
import type { Member, MemberWeek, WeekStatus } from '@/data/types';
import { Text } from './Text';
import { Icon } from './Icon';
import { tap } from '@/lib/haptics';

type Props = {
  members: Member[];
  memberWeeks: MemberWeek[];
  weeks: WeekStatus[];
  totalWeeks: number;
  current: number | null;
  mode?: GoalMode;
  /** Compact = no labels, for cards. */
  compact?: boolean;
  onWeekPress?: (week: number) => void;
  /** Render only these weeks (for a single-week recap). */
  only?: number[];
};

/**
 * The season weave (design direction 7.1). Every member is a vertical thread in their colour; every week is
 * a row. Meeting your commitment weaves your colour across that row. When everyone meets it, the row becomes
 * a complete band. Missed weeks stay a plain thin thread, never red. Each row has a text equivalent.
 */
export function Weave({ members, memberWeeks, weeks, totalWeeks, current, compact, onWeekPress, only, mode = 'commitment' }: Props) {
  const { color, memberColors } = useTheme();
  const byKey = new Map(memberWeeks.map((mw) => [`${mw.user_id}:${mw.week}`, mw]));
  const statusByWeek = new Map(weeks.map((w) => [w.week, w]));
  const rowH = compact ? 14 : 36;
  const gap = compact ? 4 : 8;

  return (
    <View style={{ gap }}>
      {!compact ? (
        <View style={styles.row} aria-hidden>
          <View style={styles.weekLabel} />
          <View style={styles.heads}>
            {members.map((m) => (
              <View key={m.user_id} style={styles.head}>
                <View style={[styles.initial, { backgroundColor: memberColor(memberColors, m.color_index) }]}>
                  <Text variant="caption" style={{ color: color.surface, fontWeight: '700', lineHeight: 14 }}>{m.display_name.charAt(0).toUpperCase()}</Text>
                </View>
              </View>
            ))}
          </View>
          <View style={styles.badge} />
        </View>
      ) : null}
      {(only ?? Array.from({ length: totalWeeks }, (_, i) => i + 1)).map((week) => {
        const st = statusByWeek.get(week);
        const states = members.map((m) => threadState(byKey.get(`${m.user_id}:${week}`), week, current, mode));
        const isCurrent = week === current;
        const future = current !== null && week > current;
        const label = weekLabel(week, st, future, isCurrent);
        const row = (
          <View style={styles.row}>
            {!compact ? (
              <View style={styles.weekLabel}>
                <Text variant="caption" color={isCurrent ? 'accent' : 'textTertiary'} style={{ fontWeight: isCurrent ? '700' : '500', fontVariant: ['tabular-nums'] }}>
                  {`W${week}`}
                </Text>
              </View>
            ) : null}
            <View style={{ flex: 1 }}>
              <WeaveRow states={states} colors={members.map((m) => memberColor(memberColors, m.color_index))} height={rowH} full={!!st?.full_week && !future} strong={!!st?.strong && !future} current={isCurrent} compact={compact} />
            </View>
            {!compact ? (
              <View style={styles.badge}>
                {st?.strong && !future ? <Icon name="award" size={18} color="celebrate" /> : isCurrent ? <View style={[styles.dot, { backgroundColor: color.accent }]} /> : null}
              </View>
            ) : null}
          </View>
        );
        return onWeekPress && !future ? (
          <Pressable key={week} accessibilityRole="button" accessibilityLabel={label} accessibilityHint="Opens the week recap" onPress={() => { tap(); onWeekPress(week); }} hitSlop={{ top: 4, bottom: 4 }} style={({ pressed }) => pressed && { opacity: 0.6 }}>
            {row}
          </Pressable>
        ) : (
          <View key={week} accessible accessibilityLabel={label}>{row}</View>
        );
      })}
    </View>
  );
}

function weekLabel(week: number, st: WeekStatus | undefined, future: boolean, current: boolean): string {
  if (future) return `Week ${week}: not started yet`;
  if (!st || st.expected === 0) return `Week ${week}: no commitments yet`;
  const base = `Week ${week}${current ? ' (this week)' : ''}: ${st.met} of ${st.expected} members did their part`;
  return st.full_week ? `${base}. Complete band.` : st.strong ? `${base}. Strong week.` : `${base}.`;
}

function WeaveRow({ states, colors, height, full, strong, current, compact }: {
  states: ThreadState[]; colors: string[]; height: number; full: boolean; strong: boolean; current: boolean; compact?: boolean;
}) {
  const { color } = useTheme();
  const n = Math.max(states.length, 1);
  const W = 100 * n; // viewBox units: 100 per member
  const H = 40;
  return (
    <View style={[styles.rowBox, { height, borderRadius: compact ? 4 : radius.sm, backgroundColor: full ? color.celebrateSubtle : current ? color.accentSubtle : 'transparent' }]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        {/* weft: the row's own thread, solid when the band is complete */}
        <Line x1={0} y1={H / 2} x2={W} y2={H / 2} stroke={full ? color.celebrate : color.divider} strokeWidth={full ? 6 : 3} />
        {states.map((s, i) => {
          const x = i * 100;
          const c = colors[i] ?? color.borderStrong;
          switch (s) {
            case 'met':
              return <Rect key={i} x={x + 6} y={4} width={88} height={H - 8} rx={8} fill={c} />;
            case 'progress':
              return (
                <Rect key={i} x={x + 6} y={4} width={88} height={H - 8} rx={8} fill="none" stroke={c} strokeWidth={5} />
              );
            case 'paused':
              return <Line key={i} x1={x + 12} y1={H / 2} x2={x + 88} y2={H / 2} stroke={color.borderStrong} strokeWidth={4} strokeDasharray="10 10" />;
            case 'future':
              return <Circle key={i} cx={x + 50} cy={H / 2} r={4} fill={color.divider} />;
            case 'notYet':
            case 'uncommitted':
            default:
              return <Line key={i} x1={x + 50} y1={6} x2={x + 50} y2={H - 6} stroke={c} strokeOpacity={0.45} strokeWidth={6} strokeLinecap="round" />;
          }
        })}
      </Svg>
      {strong && !full && !compact ? <View style={[styles.strongEdge, { backgroundColor: color.celebrate }]} /> : null}
    </View>
  );
}

/** Legend for the weave, so the shapes are learnable (colour is never the only signal). */
export function WeaveLegend() {
  const { color } = useTheme();
  const item = (el: React.ReactNode, label: string) => (
    <View style={styles.legendItem}>
      <View style={{ width: 28, height: 16 }}>{el}</View>
      <Text variant="caption" color="textSecondary">{label}</Text>
    </View>
  );
  return (
    <View style={styles.legend} accessibilityRole="text" accessibilityLabel="Legend: filled block means commitment met, outline means on the way, thin thread means not this time, dashed means rest week.">
      {item(<View style={{ flex: 1, borderRadius: 4, backgroundColor: color.accent }} />, 'Met')}
      {item(<View style={{ flex: 1, borderRadius: 4, borderWidth: 2, borderColor: color.accent }} />, 'On the way')}
      {item(<View style={{ alignSelf: 'center', width: 3, flex: 1, borderRadius: 2, backgroundColor: color.borderStrong }} />, 'Not this time')}
      {item(<View style={{ marginTop: 7, height: 2, borderTopWidth: 2, borderStyle: 'dashed', borderColor: color.borderStrong }} />, 'Rest week')}
      {item(<View style={{ flex: 1, borderRadius: 4, backgroundColor: color.celebrateSubtle, borderBottomWidth: 3, borderColor: color.celebrate }} />, 'Full band')}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  weekLabel: { width: 26 },
  badge: { width: 20, alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: radius.full },
  rowBox: { overflow: 'hidden', justifyContent: 'center' },
  heads: { flex: 1, flexDirection: 'row' },
  head: { flex: 1, alignItems: 'center' },
  initial: { width: 20, height: 20, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  strongEdge: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space[3] },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
});
