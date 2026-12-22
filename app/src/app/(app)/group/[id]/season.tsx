import { View } from 'react-native';
import { closeModal } from '@/lib/nav';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListRow, RowGroup, Section } from '@/components/Section';
import { ErrorState, Loading, confirm, useToast } from '@/components/Feedback';
import { Weave, WeaveLegend } from '@/components/Weave';
import { SeasonPath } from '@/components/SeasonPath';
import { useApi } from '@/lib/auth';
import { useQuery, invalidate } from '@/data/query';
import { formatRange, strongWeeksSoFar, weekDates } from '@/data/season';
import { errorMessage } from '@/lib/errors';
import { shortDate } from '@/lib/format';
import { copy } from '@/copy/en';
import { space } from '@/theme';

const t = copy.season;

export default function SeasonDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const api = useApi();
  const toast = useToast();
  const q = useQuery(() => api.getGroup(id), [api, id]);
  if (q.loading) return <Screen edges={['bottom']}><Loading /></Screen>;
  if (q.error || !q.data) return <Screen edges={['bottom']}><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  const d = q.data;
  const s = d.season;
  const admin = d.myRole !== 'member';
  if (!s) return <Screen edges={['bottom']}><Stack.Screen options={{ title: t.detailsTitle }} /><Text>{copy.group.noSeasonTitle}</Text></Screen>;
  const cw = d.currentWeek;
  const over = cw !== null && cw > s.weeks;
  const strong = strongWeeksSoFar(d.weeks, cw);

  const end = async () => {
    if (!(await confirm(t.endConfirm, t.end))) return;
    try { await api.endSeason(s.id); invalidate(); toast({ message: t.ended, icon: 'check' }); closeModal({ pathname: '/group/[id]', params: { id } }); } catch (e) { toast({ message: errorMessage(e), icon: 'alert-circle' }); }
  };

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: s.name }} />
      <View style={{ gap: space[1] }}>
        <Text variant="eyebrow" color="textTertiary">{`${shortDate(s.starts_on)} – ${shortDate(weekDates(s.starts_on, s.weeks).end)}`}</Text>
        <Text variant="title1">{s.name}</Text>
        <Text color="textSecondary">{copy.groups.strongSoFar(strong, s.target_strong_weeks)}</Text>
      </View>

      {over ? (
        <Card tone="celebrate" style={{ gap: space[3] }}>
          <Text variant="eyebrow" color="textSecondary">{t.ended}</Text>
          <Text variant="title2">{t.keepsake}</Text>
          <Text>{t.keepsakeBody(strong, s.target_strong_weeks)}</Text>
          <Weave mode={s.goal_mode} members={d.members} memberWeeks={d.memberWeeks} weeks={d.weeks} totalWeeks={s.weeks} current={cw} />
          {admin ? <Button label={t.next} icon="play" variant="celebrate" onPress={async () => {
            try { await api.endSeason(s.id); invalidate(); router.replace({ pathname: '/group/[id]/season-new', params: { id } }); } catch (e) { toast({ message: errorMessage(e), icon: 'alert-circle' }); }
          }} /> : null}
        </Card>
      ) : null}

      <Section eyebrow={copy.group.path}>
        <Card style={{ paddingVertical: space[6] }}>
          <SeasonPath total={s.weeks} weeks={d.weeks} current={cw} target={s.target_strong_weeks} />
        </Card>
      </Section>

      {!over ? (
        <Section eyebrow={copy.group.weave}>
          <Card>
            <Weave mode={s.goal_mode} members={d.members} memberWeeks={d.memberWeeks} weeks={d.weeks} totalWeeks={s.weeks} current={cw}
              onWeekPress={(w) => router.push({ pathname: '/group/[id]/week/[week]', params: { id, week: String(w) } })} />
            <WeaveLegend />
          </Card>
        </Section>
      ) : null}

      <Section eyebrow={t.weeks}>
        <RowGroup>
          {d.weeks.map((w) => {
            const { start, end: e } = weekDates(s.starts_on, w.week);
            const future = cw !== null && w.week > cw;
            return (
              <ListRow key={w.week} title={t.weekRow(w.week, w.met, w.expected)} subtitle={formatRange(start, e)}
                icon={future ? 'circle' : w.full_week ? 'award' : w.strong ? 'star' : w.week === cw ? 'zap' : 'check'}
                iconColor={w.strong && !future ? 'celebrate' : w.week === cw ? 'accent' : 'textTertiary'}
                value={future ? undefined : w.full_week ? copy.week.full : w.strong ? copy.week.strong : w.week === cw ? copy.week.inProgress : undefined}
                onPress={future ? undefined : () => router.push({ pathname: '/group/[id]/week/[week]', params: { id, week: String(w.week) } })} />
            );
          })}
        </RowGroup>
      </Section>

      <Section eyebrow={t.rules}>
        <Card tone="muted"><Text variant="callout">{t.summary(s.weeks, s.target_strong_weeks, s.goal_mode === 'points' ? copy.game.modes.summary.points(s.weekly_points ?? 0) : s.goal_mode === 'body' ? copy.game.modes.summary.body(s.body_target ?? 8) : copy.game.modes.summary.commitment(s.threshold_pct), s.min_minutes)}</Text></Card>
      </Section>

      {d.pastSeasons.length > 0 ? (
        <Section eyebrow={copy.group.pastSeasons}>
          <RowGroup>
            {d.pastSeasons.map((p) => <ListRow key={p.id} icon="archive" title={p.name} subtitle={`${shortDate(p.starts_on)} · ${p.weeks} weeks`} />)}
          </RowGroup>
        </Section>
      ) : null}

      {admin && !over ? <Button label={t.end} variant="danger" icon="square" onPress={end} /> : null}
    </Screen>
  );
}
