import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
import { BADGES, cabinLevel, GOAL_MODES, type Badge, type BadgeId, type GoalMode, type PointsBreakdown } from '@/data/game';
import { copy } from '@/copy/en';
import { tap } from '@/lib/haptics';
import { minTouchTarget, radius, space, useTheme } from '@/theme';
import { Icon, type IconName } from './Icon';
import { ProgressBar } from './Progress';
import { Text } from './Text';
import { Panda, useMascot } from './Panda';

/** The group's cabin: it grows with every counted session and never shrinks (D-022). */
export function CabinScene({ level, height = 120 }: { level: number; height?: number }) {
  const { color } = useTheme();
  const wood = color.celebrateShade;
  const roof = color.accentShade;
  const tree = color.success;
  const at = (n: number) => level >= n;
  return (
    <Svg width="100%" height={height} viewBox="0 0 220 120" preserveAspectRatio="xMidYMax meet" aria-hidden>
      <Circle cx={190} cy={24} r={12} fill={color.celebrate} opacity={0.85} />
      <Path d="M0 96 Q60 84 120 92 T220 90 L220 120 L0 120 Z" fill={color.successSubtle} />
      {/* pines */}
      {[[18, 92, 1], [34, 94, 0.8], [158, 90, 0.9]].map(([x, y, s], i) => (
        <G key={i}>
          <Path d={`M${x} ${y! - 34 * s!} L${x! - 11 * s!} ${y} L${x! + 11 * s!} ${y} Z`} fill={tree} />
          <Rect x={x! - 1.5} y={y} width={3} height={5} fill={wood} />
        </G>
      ))}
      {at(6) ? (
        <G>
          <Path d="M150 104 Q185 98 220 102 L220 120 L140 120 Z" fill={color.accent} opacity={0.55} />
          <Rect x={168} y={100} width={34} height={3} fill={wood} />
          {[172, 182, 192].map((x) => <Line key={x} x1={x} y1={103} x2={x} y2={110} stroke={wood} strokeWidth={2} />)}
        </G>
      ) : null}
      {at(2) ? <Rect x={66} y={90} width={70} height={7} rx={2} fill={color.borderStrong} /> : null}
      {at(3) ? (
        <G>
          <Rect x={70} y={60} width={62} height={31} fill={wood} />
          {[66, 72, 78, 84].map((y) => <Line key={y} x1={70} y1={y} x2={132} y2={y} stroke={color.celebrate} strokeWidth={1} opacity={0.6} />)}
          <Rect x={95} y={72} width={12} height={19} rx={1.5} fill={roof} />
        </G>
      ) : null}
      {at(4) ? <Path d="M62 62 L101 34 L140 62 Z" fill={roof} /> : null}
      {at(5) ? (
        <G>
          <Rect x={116} y={40} width={7} height={14} fill={color.borderStrong} />
          <Path d="M119 36 q-5 -6 0 -11 q5 -5 0 -11" stroke={color.textTertiary} strokeWidth={2} fill="none" opacity={0.6} />
          <Rect x={138} y={74} width={22} height={17} fill={wood} />
          <Path d="M135 76 L149 65 L163 76 Z" fill={roof} />
        </G>
      ) : null}
      {at(7) ? (
        <G>
          <Rect x={77} y={68} width={11} height={9} rx={1} fill={color.celebrate} />
          <Rect x={114} y={68} width={11} height={9} rx={1} fill={color.celebrate} />
        </G>
      ) : null}
      {at(8) ? (
        <G>
          <Rect x={30} y={74} width={26} height={20} fill={wood} />
          <Path d="M26 76 L43 62 L60 76 Z" fill={roof} />
          <Line x1={101} y1={34} x2={101} y2={14} stroke={color.text} strokeWidth={1.5} />
          <Path d="M101 14 L114 18 L101 22 Z" fill={color.error} />
        </G>
      ) : null}
      {level <= 1 ? <Rect x={78} y={93} width={46} height={4} rx={2} fill={wood} opacity={0.7} /> : null}
    </Svg>
  );
}

export function CabinCard({ points, onPress }: { points: number; onPress?: () => void }) {
  const { color } = useTheme();
  const mascot = useMascot();
  const c = cabinLevel(points);
  const left = c.next ? c.next.at - c.points : 0;
  const label = `${copy.game.cabin.title}. ${copy.game.cabin.level(c.level, c.name)}. ${c.next ? copy.game.cabin.next(left, c.next.name) : copy.game.cabin.max}`;
  const body = (
    <>
      <View style={styles.cabinHead}>
        <View style={{ flex: 1 }}>
          <Text variant="eyebrow" color="textTertiary">{copy.game.cabin.title}</Text>
          <Text variant="headline">{copy.game.cabin.level(c.level, c.name)}</Text>
        </View>
        <Text variant="footnote" color="textSecondary" style={{ fontVariant: ['tabular-nums'] }}>{copy.game.points.groupTotal(c.points)}</Text>
      </View>
      <View style={[styles.scene, { backgroundColor: color.accentSubtle }]}>
        <CabinScene level={c.level} />
        {/* Panu hangs out at the group's cabin */}
        {mascot ? <Panda mood={c.level >= 4 ? 'happy' : 'lift'} size={40} interactive={false} style={styles.cabinPanda} /> : null}
      </View>
      {c.next ? (
        <View style={{ gap: space[1] }}>
          <ProgressBar value={c.progress * 100} max={100} tone="celebrate" height={12} label={copy.game.cabin.next(left, c.next.name)} />
          <Text variant="footnote" color="textSecondary">{copy.game.cabin.next(left, c.next.name)}</Text>
        </View>
      ) : <Text variant="footnote" color="textSecondary">{copy.game.cabin.max}</Text>}
    </>
  );
  const style = [styles.card, { backgroundColor: color.surface, borderColor: color.divider }];
  if (!onPress) return <View style={style} accessible accessibilityLabel={label}>{body}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => { tap(); onPress(); }} style={({ pressed }) => [...style, pressed && { opacity: 0.9 }]}>
      {body}
    </Pressable>
  );
}

/** "+12 for the group" with where the points came from, and the cap rule in plain words. */
export function PointsBreakdownView({ points, compact }: { points: PointsBreakdown; compact?: boolean }) {
  const { color } = useTheme();
  const rows: [string, number][] = [[copy.game.points.showUp, points.showUp], [copy.game.points.time, points.time], [copy.game.points.body, points.body]];
  return (
    <View style={[styles.points, { backgroundColor: color.celebrateSubtle }]} accessible
      accessibilityLabel={`${copy.game.points.preview(points.total)}: ${rows.map(([k, v]) => `${k} ${v}`).join(', ')}`}>
      <View style={styles.pointsHead}>
        <View style={[styles.pointsIcon, { backgroundColor: color.celebrate }]}><Icon name="zap" size={16} color="onCelebrate" /></View>
        <Text variant="headline" style={{ fontVariant: ['tabular-nums'] }}>{copy.game.points.preview(points.total)}</Text>
      </View>
      <View style={styles.pointsRow}>
        {rows.map(([k, v]) => (
          <View key={k} style={styles.pointsCell}>
            <Text variant="title2" style={{ fontVariant: ['tabular-nums'] }}>{v}</Text>
            <Text variant="caption" color="textSecondary">{k}</Text>
          </View>
        ))}
      </View>
      {compact ? null : <Text variant="caption" color="textSecondary">{copy.game.points.caps}</Text>}
    </View>
  );
}

const BADGE_ICON: Record<BadgeId, IconName> = {
  first: 'flag', photo: 'camera', early: 'sunrise', variety: 'compass', fullBody: 'user-check',
  comeback: 'refresh-cw', rested: 'moon', cheer: 'heart', team: 'users', finisher: 'award',
};

/** Personal badges: about exploring and showing up, never about beating anyone. */
export function BadgeGrid({ badges }: { badges: Badge[] }) {
  const { color } = useTheme();
  const byId = new Map(badges.map((b) => [b.id, b]));
  return (
    <View style={styles.badges}>
      {BADGES.map((id) => {
        const b = byId.get(id) ?? { id, earned: false, progress: 0, of: 1 };
        const c = copy.game.badges.items[id];
        return (
          <View key={id} accessible accessibilityLabel={`${c.title}: ${b.earned ? 'earned' : `${b.progress} of ${b.of}`}. ${c.body}`}
            style={[styles.badge, b.earned ? { backgroundColor: color.celebrateSubtle, borderColor: color.celebrate } : { borderColor: color.divider, borderStyle: 'dashed' }]}>
            <View style={[styles.badgeIcon, { backgroundColor: b.earned ? color.celebrate : color.surfaceMuted, borderBottomColor: b.earned ? color.celebrateShade : color.divider }]}>
              <Icon name={BADGE_ICON[id]} size={20} color={b.earned ? 'onCelebrate' : 'textTertiary'} />
            </View>
            <View style={{ flex: 1, gap: 1 }}>
              <Text variant="footnote" style={{ fontWeight: '700' }} numberOfLines={2}>{c.title}</Text>
              <Text variant="caption" color="textTertiary" numberOfLines={2}>{b.earned || b.of <= 1 ? c.body : `${c.body} · ${b.progress}/${b.of}`}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const MODE_ICON: Record<GoalMode, IconName> = { commitment: 'target', points: 'zap', body: 'user' };

/** Big radio cards for the season's goal mode. */
export function GoalModePicker({ value, onChange }: { value: GoalMode; onChange: (m: GoalMode) => void }) {
  const { color } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={copy.game.modes.title} style={{ gap: space[2] }}>
      {GOAL_MODES.map((m) => {
        const on = m === value;
        const c = copy.game.modes.items[m];
        return (
          <Pressable key={m} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${c.title}. ${c.body}`}
            onPress={() => { tap(); onChange(m); }}
            style={({ pressed }) => [styles.mode, { minHeight: minTouchTarget, borderColor: on ? color.accent : color.divider, backgroundColor: on ? color.accentSubtle : color.surface }, pressed && { opacity: 0.85 }]}>
            <View style={[styles.modeIcon, { backgroundColor: on ? color.accent : color.surfaceMuted }]}>
              <Icon name={MODE_ICON[m]} size={20} color={on ? 'onAccent' : 'textSecondary'} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="headline">{c.title}</Text>
              <Text variant="footnote" color="textSecondary">{c.body}</Text>
            </View>
            <View style={[styles.radio, { borderColor: on ? color.accent : color.borderStrong }]}>
              {on ? <View style={[styles.radioDot, { backgroundColor: color.accent }]} /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ModeIcon({ mode, size = 16 }: { mode: GoalMode; size?: number }) {
  return <Icon name={MODE_ICON[mode]} size={size} color="textSecondary" />;
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, padding: space[4], gap: space[3] },
  cabinHead: { flexDirection: 'row', alignItems: 'flex-end', gap: space[2] },
  scene: { borderRadius: radius.lg, overflow: 'hidden', paddingTop: space[2] },
  cabinPanda: { position: 'absolute', left: '34%', bottom: 2 },
  points: { borderRadius: radius.lg, padding: space[3], gap: space[2] },
  pointsHead: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  pointsIcon: { width: 28, height: 28, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  pointsRow: { flexDirection: 'row', gap: space[2] },
  pointsCell: { flex: 1, alignItems: 'center' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space[2] },
  badge: { width: '48.5%', flexDirection: 'row', alignItems: 'center', gap: space[2], padding: space[2], borderRadius: radius.lg, borderWidth: 1.5, minHeight: 64 },
  badgeIcon: { width: 36, height: 36, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3 },
  mode: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], borderRadius: radius.lg, borderWidth: 1.5 },
  modeIcon: { width: 40, height: 40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  radio: { width: 22, height: 22, borderRadius: radius.full, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 12, height: 12, borderRadius: radius.full },
});
