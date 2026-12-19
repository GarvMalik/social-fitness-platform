import { Pressable, StyleSheet, View } from 'react-native';
import { memberColor, minTouchTarget, radius, space, useTheme } from '@/theme';
import { copy } from '@/copy/en';
import { tap } from '@/lib/haptics';
import { daysLeftInWeek, threadState, weekQuest, type Milestone } from '@/data/season';
import { MUSCLES, type GoalMode } from '@/data/game';
import { useGameUi } from '@/lib/prefs';
import type { Member, MemberWeek, Season, WeekStatus } from '@/data/types';
import { Avatar, type AvatarState } from './Avatar';
import { Icon, type IconName } from './Icon';
import { ProgressBar } from './Progress';
import { Text } from './Text';

export function avatarStateFor(mw: MemberWeek | undefined, week: number | null, mode: GoalMode = 'commitment'): AvatarState {
  const s = threadState(mw, week ?? 1, week, mode);
  return s === 'met' ? 'met' : s === 'progress' ? 'progress' : s === 'paused' ? 'paused' : 'notYet';
}

/**
 * Weekly group quest (after Duolingo's Friends Quest): one shared bar, everyone's avatar, a clear "how many more".
 * The bar fills with members who did their part; the target notch is the strong-week threshold.
 */
export function QuestCard({ season, week, status, members, memberWeeks, onPress }: {
  season: Season; week: number; status: WeekStatus | null; members: Member[]; memberWeeks: MemberWeek[]; onPress?: () => void;
}) {
  const { color } = useTheme();
  const ui = useGameUi();
  const mode = season.goal_mode;
  const q = weekQuest(season, status);
  const expected = status?.expected ?? 0;
  const met = status?.met ?? 0;
  const strong = !!status?.strong;
  const full = !!status?.full_week;
  const days = daysLeftInWeek(season);
  const headline = full ? copy.group.heroFull
    : mode === 'points' ? (ui.points ? copy.game.quest.points(q.remaining) : copy.game.quest.calm(q.done))
    : mode === 'body' ? copy.game.quest.body(q.remaining)
    : expected === 0 ? copy.home.noCommitHero : copy.home.questNeed(q.remaining);
  const line = mode === 'points' ? (ui.points ? copy.game.quest.pointsLine(q.current, q.target) : copy.game.quest.calm(q.done))
    : mode === 'body' ? copy.game.quest.bodyLine(q.current, q.target) : copy.home.questLine(met, expected);
  const open = mode === 'body' && !strong ? MUSCLES.filter((m) => !(status?.muscles ?? []).includes(m)).map((m) => copy.game.muscle[m]) : [];
  const showBar = mode !== 'commitment' || expected > 0;
  const body = (
    <>
      <View style={styles.questHead}>
        <View style={[styles.questIcon, { backgroundColor: strong ? color.celebrate : color.accent }]}>
          <Icon name={strong ? 'award' : 'users'} size={22} color={strong ? 'onCelebrate' : 'onAccent'} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="eyebrow" color="textTertiary">{ui.countdowns ? `${copy.game.modes.items[mode].short} · ${copy.home.daysLeft(days)}` : copy.game.modes.items[mode].short}</Text>
          <Text variant="headline">{headline}</Text>
        </View>
      </View>
      {showBar ? (
        <View style={{ gap: space[2] }}>
          <View>
            <ProgressBar value={q.current} max={Math.max(q.target, 1)} tone={strong ? 'celebrate' : 'accent'} height={18} label={line} />
          </View>
          <View style={styles.questFoot}>
            <Text variant="footnote" color="textSecondary" style={{ flex: 1 }}>{mode === 'commitment' ? line : copy.home.questLine(met, expected)}</Text>
            {mode === 'points' && !ui.points ? null : <Text variant="footnote" color="textSecondary" style={{ fontVariant: ['tabular-nums'], fontWeight: '700' }}>{`${Math.min(q.current, q.target)} / ${q.target}`}</Text>}
          </View>
          {open.length > 0 && open.length <= 5 ? <Text variant="footnote" color="textSecondary">{copy.game.quest.missing(open.join(', '))}</Text> : null}
        </View>
      ) : null}
      <View style={styles.avatars}>
        {members.map((m) => {
          const mw = memberWeeks.find((x) => x.user_id === m.user_id && x.week === week);
          return (
            <View key={m.user_id} style={{ alignItems: 'center', gap: 2, width: 52 }}>
              <Avatar name={m.display_name} colorIndex={m.color_index} avatar={m.avatar} size={44} state={avatarStateFor(mw, week, mode)} />
              <Text variant="caption" color="textSecondary" numberOfLines={1}>{m.display_name}</Text>
            </View>
          );
        })}
      </View>
    </>
  );
  const tone = strong ? color.celebrateSubtle : color.surface;
  const style = [styles.quest, { backgroundColor: tone, borderColor: strong ? color.celebrate : color.divider }];
  if (!onPress) return <View style={style}>{body}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${copy.game.modes.items[mode].short}: ${line}. ${headline}.${ui.countdowns ? ` ${copy.home.daysLeft(days)}.` : ''}`}
      onPress={() => { tap(); onPress(); }} style={({ pressed }) => [...style, pressed && { opacity: 0.9 }]}>
      {body}
    </Pressable>
  );
}

/** Member list with this week's status in words (never only colour). */
export function MemberWeekList({ members, memberWeeks, week, myId, onPress, mode = 'commitment' }: { members: Member[]; memberWeeks: MemberWeek[]; week: number; myId: string; onPress?: (m: Member) => void; mode?: GoalMode }) {
  const { color } = useTheme();
  return (
    <View style={[styles.list, { backgroundColor: color.surface, borderColor: color.divider }]}>
      {members.map((m, i) => {
        const mw = memberWeeks.find((x) => x.user_id === m.user_id && x.week === week);
        const st = avatarStateFor(mw, week, mode);
        const goal = mw?.commitment ?? (mode === 'commitment' ? null : 1);
        const status = mw?.paused ? copy.group.memberStatus.paused
          : !mw || goal === null ? copy.group.memberStatus.uncommitted
          : mw.met ? copy.group.memberStatus.met : copy.group.memberStatus.progress(mw.counted, goal);
        const n = goal ?? 0;
        const row = (
          <>
            <Avatar name={m.display_name} colorIndex={m.color_index} avatar={m.avatar} size={40} state={st} />
            <View style={{ flex: 1 }}>
              <Text variant="body">{m.user_id === myId ? `${m.display_name} (${copy.group.you})` : m.display_name}</Text>
              {m.role !== 'member' ? <Text variant="caption" color="textTertiary">{m.role === 'owner' ? copy.group.owner : copy.group.admin}</Text> : null}
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
              <Text variant="footnote" color={st === 'met' ? 'success' : 'textSecondary'} style={{ fontWeight: st === 'met' ? '700' : '500' }}>{status}</Text>
              {mw && goal !== null && !mw.paused ? <Dots done={mw.counted} total={n} /> : null}
            </View>
          </>
        );
        const sep = i > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.divider } : null;
        return onPress ? (
          <Pressable key={m.user_id} accessibilityRole="button" accessibilityLabel={`${m.display_name}, ${status}`} onPress={() => { tap(); onPress(m); }} style={({ pressed }) => [styles.row, sep, pressed && { backgroundColor: color.surfaceMuted }]}>{row}</Pressable>
        ) : (
          <View key={m.user_id} accessible accessibilityLabel={`${m.display_name}, ${status}`} style={[styles.row, sep]}>{row}</View>
        );
      })}
    </View>
  );
}

/** Session dots: filled up to the commitment, extra sessions as a "+N". */
export function Dots({ done, total }: { done: number; total: number }) {
  const { color } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 3, alignItems: 'center' }} aria-hidden>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={{ width: 8, height: 8, borderRadius: radius.full, backgroundColor: i < done ? color.success : color.track }} />
      ))}
      {done > total ? <Text variant="caption" color="success" style={{ fontWeight: '700' }}>{`+${done - total}`}</Text> : null}
    </View>
  );
}

const MILESTONE_ICON: Record<Milestone['id'], IconName> = { first_strong: 'star', full_house: 'award', halfway: 'flag', target: 'target', season_done: 'gift' };

/** The few group milestones. Locked ones are calm outlines, not greyed-out "failures". */
export function MilestoneGrid({ items }: { items: Milestone[] }) {
  const { color } = useTheme();
  return (
    <View style={styles.grid}>
      {items.map((m) => {
        const c = copy.milestones[m.id];
        return (
          <View key={m.id} accessible accessibilityLabel={`${c.title}: ${m.achieved ? (m.week ? copy.milestones.weekLabel(m.week) : 'reached') : copy.milestones.locked}. ${c.body}`}
            style={[styles.badge, m.achieved ? { backgroundColor: color.celebrateSubtle, borderColor: color.celebrate } : { borderColor: color.divider, borderStyle: 'dashed' }]}>
            <View style={[styles.badgeIcon, { backgroundColor: m.achieved ? color.celebrate : color.surfaceMuted, borderBottomColor: m.achieved ? color.celebrateShade : color.divider }]}>
              <Icon name={MILESTONE_ICON[m.id]} size={22} color={m.achieved ? 'onCelebrate' : 'textTertiary'} />
            </View>
            <Text variant="footnote" align="center" style={{ fontWeight: '700' }} numberOfLines={2}>{c.title}</Text>
            <Text variant="caption" color="textTertiary" align="center">{m.achieved ? (m.week ? copy.milestones.weekLabel(m.week) : '✓') : copy.milestones.locked}</Text>
          </View>
        );
      })}
    </View>
  );
}

/** Choose one of the 8 member colours. */
export function ColorPicker({ value, onChange, label }: { value: number; onChange: (i: number) => void; label: string }) {
  const { memberColors, color } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.swatches}>
      {memberColors.map((c, i) => {
        const on = i === value;
        return (
          <Pressable key={i} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`Colour ${i + 1}`} onPress={() => { tap(); onChange(i); }}
            style={[styles.swatch, { borderColor: on ? color.text : 'transparent' }]}>
            <View style={[styles.swatchInner, { backgroundColor: memberColor(memberColors, i) }]}>{on ? <Icon name="check" size={18} color={color.surface} /> : null}</View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  quest: { borderRadius: radius.xl, borderWidth: 1.5, padding: space[4], gap: space[4] },
  questHead: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  questIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  questFoot: { flexDirection: 'row', justifyContent: 'space-between' },
  avatars: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  list: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[4], paddingVertical: space[3], minHeight: minTouchTarget },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  badge: { width: '31%', flexGrow: 1, alignItems: 'center', gap: space[1], padding: space[3], borderRadius: radius.lg, borderWidth: 1.5 },
  badgeIcon: { width: 48, height: 48, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4, marginBottom: space[1] },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  swatch: { width: 48, height: 48, borderRadius: radius.full, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  swatchInner: { width: 38, height: 38, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
});
