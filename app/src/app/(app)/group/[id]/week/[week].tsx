import { StyleSheet, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Card } from '@/components/Card';
import { Avatar } from '@/components/Avatar';
import { Icon } from '@/components/Icon';
import { Section } from '@/components/Section';
import { ErrorState, Loading } from '@/components/Feedback';
import { Dots } from '@/components/GroupParts';
import { Weave } from '@/components/Weave';
import { useApi } from '@/lib/auth';
import { useQuery } from '@/data/query';
import { formatRange, weekDates, weekQuest } from '@/data/season';
import { BodyMap } from '@/components/BodyMap';
import { muscleHeat } from '@/data/game';
import { useGameUi } from '@/lib/prefs';
import type { Member, MemberWeek, Season } from '@/data/types';
import { copy } from '@/copy/en';
import { radius, space, useTheme } from '@/theme';

const t = copy.week;

export default function WeekRecap() {
  const { id, week: w } = useLocalSearchParams<{ id: string; week: string }>();
  const week = Number(w);
  const api = useApi();
  const { color } = useTheme();
  const q = useQuery(() => api.getGroup(id), [api, id]);
  const ui = useGameUi();
  if (q.loading) return <Screen edges={['bottom']}><Loading /></Screen>;
  if (q.error || !q.data || !q.data.season) return <Screen edges={['bottom']}><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  const d = q.data;
  const s = d.season!;
  const st = d.weeks.find((x) => x.week === week);
  const live = week === d.currentWeek;
  const { start, end } = weekDates(s.starts_on, week);
  const rows = d.memberWeeks.filter((m) => m.week === week);
  const by = (pred: (m: MemberWeek) => boolean) => d.members.filter((m) => { const r = rows.find((x) => x.user_id === m.user_id); return r && pred(r); });
  const met = by((r) => r.met && !r.paused);
  const resting = by((r) => r.paused);
  const notYet = by((r) => !r.met && !r.paused);
  const total = rows.reduce((n, r) => n + r.counted, 0);
  const tone = st?.full_week ? 'celebrate' : st?.strong ? 'celebrate' : 'muted';
  const quest = weekQuest(s, st);
  const line = s.goal_mode === 'points' ? copy.game.quest.pointsLine(quest.current, quest.target)
    : s.goal_mode === 'body' ? copy.game.quest.bodyLine(quest.current, quest.target)
    : st && st.expected > 0 ? copy.home.questLine(st.met, st.expected) : copy.home.noCommitHero;
  const heat = muscleHeat(rows.map((r) => r.muscles));
  const head = st?.full_week ? t.full : st?.strong ? t.strong : live ? t.inProgress : t.quiet;

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: t.title(week) }} />
      <Card tone={tone} style={{ alignItems: 'center', gap: space[3], paddingVertical: space[6] }}>
        <View style={[styles.badge, { backgroundColor: st?.strong ? color.celebrate : color.surface, borderBottomColor: st?.strong ? color.celebrateShade : color.divider }]}>
          <Icon name={st?.full_week ? 'award' : st?.strong ? 'star' : live ? 'zap' : 'cloud'} size={34} color={st?.strong ? 'onCelebrate' : 'textSecondary'} />
        </View>
        <Text variant="eyebrow" color="textSecondary">{`${t.title(week)} · ${formatRange(start, end)}`}</Text>
        <Text variant="title1" align="center">{head}</Text>
        <Text color="textSecondary" align="center">{line}</Text>
        {!st?.strong && !live ? <Text variant="footnote" color="textSecondary" align="center">{t.quietBody}</Text> : null}
        <Text variant="stat">{t.totalSessions(total)}</Text>
        {ui.points && s.goal_mode !== 'points' && (st?.points ?? 0) > 0 ? <Text variant="footnote" color="textSecondary">{copy.game.points.groupTotal(st!.points)}</Text> : null}
      </Card>

      <Section eyebrow={copy.game.body.groupWeekN(week)} hint={copy.game.body.covered(st?.muscles.length ?? 0, 8)}>
        <Card><BodyMap heat={heat} size={160} /></Card>
      </Section>

      <Weave mode={d.season?.goal_mode} members={d.members} memberWeeks={d.memberWeeks} weeks={d.weeks} totalWeeks={d.season?.weeks ?? week} current={live ? week : week + 1} only={[week]} />

      <Group title={t.met} people={met} rows={rows} mode={s.goal_mode} />
      <Group title={live ? copy.week.inProgress : t.notThisTime} people={notYet} rows={rows} mode={s.goal_mode} />
      <Group title={t.rest} people={resting} rows={rows} mode={s.goal_mode} />
    </Screen>
  );
}

function Group({ title, people, rows, mode }: { title: string; people: Member[]; rows: MemberWeek[]; mode: Season['goal_mode'] }) {
  if (people.length === 0) return null;
  return (
    <Section eyebrow={`${title} · ${people.length}`}>
      <View style={{ gap: space[3] }}>
        {people.map((m) => {
          const r = rows.find((x) => x.user_id === m.user_id)!;
          const goal = r.commitment ?? (mode === 'commitment' ? null : 1);
          return (
            <View key={m.user_id} style={styles.row} accessible accessibilityLabel={`${m.display_name}: ${r.paused ? t.rest : goal ? copy.group.memberStatus.progress(r.counted, goal) : copy.group.memberStatus.uncommitted}`}>
              <Avatar name={m.display_name} colorIndex={m.color_index} avatar={m.avatar} size={40} state={r.paused ? 'paused' : r.met ? 'met' : 'notYet'} />
              <Text style={{ flex: 1 }}>{m.display_name}</Text>
              {goal && !r.paused ? <Dots done={r.counted} total={goal} /> : <Text variant="footnote" color="textSecondary">{r.paused ? t.rest : t.sessions(r.counted)}</Text>}
            </View>
          );
        })}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  badge: { width: 72, height: 72, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 44, borderRadius: radius.md },
});
