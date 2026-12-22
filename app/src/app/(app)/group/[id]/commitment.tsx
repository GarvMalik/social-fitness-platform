import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Stepper } from '@/components/Controls';
import { RowGroup, Section, SwitchRow } from '@/components/Section';
import { ErrorState, InlineError, Loading, useToast } from '@/components/Feedback';
import { Dots } from '@/components/GroupParts';
import { useApi } from '@/lib/auth';
import { useQuery, invalidate } from '@/data/query';
import { formatRange, weekDates } from '@/data/season';
import { errorMessage } from '@/lib/errors';
import { copy } from '@/copy/en';
import { space } from '@/theme';

const t = copy.commitment;

export default function Commitment() {
  const { id } = useLocalSearchParams<{ id: string; fresh?: string }>();
  const api = useApi();
  const toast = useToast();
  const q = useQuery(() => api.getGroup(id), [api, id]);
  const [picked, setSessions] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const s = q.data?.season ?? null;
  const cw = Math.max(1, q.data?.currentWeek ?? 1);
  const myWeeks = (q.data?.memberWeeks ?? []).filter((m) => m.user_id === api.userId);
  const current = myWeeks.find((m) => m.week === cw);
  const hasGoal = myWeeks.some((m) => m.commitment !== null);
  const latest = [...myWeeks].reverse().find((m) => m.commitment !== null)?.commitment ?? null;
  const sessions = picked ?? latest ?? 3;


  if (q.loading) return <Screen edges={['bottom']}><Loading /></Screen>;
  if (q.error || !q.data) return <Screen edges={['bottom']}><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  if (!s) return <Screen edges={['bottom']}><Text>{copy.group.noSeasonTitle}</Text></Screen>;

  const myRest = new Set(q.data.restWeeks.filter((r) => r.user_id === api.userId).map((r) => r.week));
  const left = s.max_rest_weeks - myRest.size;

  const save = async () => {
    setBusy(true); setError(null);
    try {
      await api.setCommitment(s.id, sessions);
      invalidate();
      toast({ message: t.saved, icon: 'check' });
      if (router.canGoBack()) router.back(); else router.replace({ pathname: '/group/[id]', params: { id } });
    } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  };

  const toggleRest = async (week: number, on: boolean) => {
    setError(null);
    try { await api.setRestWeek(s.id, week, on); invalidate(); } catch (e) { setError(errorMessage(e)); }
  };

  return (
    <Screen edges={['bottom']} footer={<Button label={t.save} icon="check" onPress={save} loading={busy} />}>
      <View style={{ gap: space[2] }}>
        <Text variant="title1">{t.title}</Text>
        <Text color="textSecondary">{s.goal_mode === 'commitment' ? t.lead : t.leadOptional(copy.game.modes.items[s.goal_mode].short)}</Text>
      </View>
      <InlineError message={error} />
      <Card style={{ gap: space[4], paddingVertical: space[6] }}>
        <Stepper label={t.title} value={sessions} min={1} max={7} onChange={setSessions} format={(v) => copy.group.perWeek(v)} />
        <View style={{ alignItems: 'center', gap: space[2] }}>
          <Dots done={sessions} total={7} />
          <Text variant="callout" color="textSecondary" accessibilityLiveRegion="polite">{t.perWeekHint(sessions)}</Text>
        </View>
      </Card>
      <Text variant="footnote" color="textSecondary">{hasGoal ? t.fromNext : t.fromNow}</Text>
      {current && current.commitment !== null && hasGoal ? <Text variant="footnote" color="textSecondary">{`${copy.home.yourPart}: ${copy.group.memberStatus.progress(current.counted, current.commitment)}`}</Text> : null}

      <Section eyebrow={t.restTitle}>
        <Text variant="footnote" color="textSecondary">{t.restLead(Math.max(0, left), s.max_rest_weeks)}</Text>
        <RowGroup>
          {Array.from({ length: s.weeks - cw + 1 }, (_, i) => cw + i).map((w) => {
            const { start, end } = weekDates(s.starts_on, w);
            const on = myRest.has(w);
            return <SwitchRow key={w} title={t.restWeek(w, formatRange(start, end))} subtitle={w === cw ? copy.group.thisWeek : undefined} value={on} disabled={!on && left <= 0} onValueChange={(v) => toggleRest(w, v)} />;
          })}
        </RowGroup>
      </Section>
    </Screen>
  );
}
