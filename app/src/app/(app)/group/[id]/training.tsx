import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Card } from '@/components/Card';
import { Section } from '@/components/Section';
import { Segmented } from '@/components/Controls';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState, Loading } from '@/components/Feedback';
import { Avatar } from '@/components/Avatar';
import { BodyMap } from '@/components/BodyMap';
import { StartWorkoutCard, TrophyMark } from '@/components/WorkoutParts';
import { MomentAvatars, avatarOf, nameOf, peopleText, useGroupTraining } from '@/components/TrainingParts';
import { useApi } from '@/lib/auth';
import { useGameUi } from '@/lib/prefs';
import { useQuery } from '@/data/query';
import { muscleHeat } from '@/data/game';
import { STRENGTH_AREAS, formatLoad, loadComparison, strengthAreasCovered, togetherMoments } from '@/data/groupTraining';
import { copy } from '@/copy/en';
import { space } from '@/theme';

const t = copy.training;
type Week = 'this' | 'last';

const dayName = (iso: string) => new Date(iso).toLocaleDateString('en-US', { weekday: 'long' });

export default function TrainingTogether() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const api = useApi();
  const ui = useGameUi();
  const [week, setWeek] = useState<Week>('this');
  const group = useQuery(() => api.getGroup(id), [api, id]);
  const q = useGroupTraining(id, week === 'this' ? 0 : -1);

  const head = <Stack.Screen options={{ title: t.title }} />;
  const picker = (
    <Segmented label={t.week} value={week} onChange={setWeek}
      options={[{ value: 'this', label: t.thisWeek }, { value: 'last', label: t.lastWeek }]} />
  );
  if (group.loading || (q.loading && !q.data)) return <Screen edges={['bottom']}>{head}{picker}<Loading /></Screen>;
  if (group.error || !group.data) return <Screen edges={['bottom']}>{head}<ErrorState error={group.error} onRetry={group.reload} /></Screen>;
  if (q.error) return <Screen edges={['bottom']}>{head}{picker}<ErrorState error={q.error} onRetry={q.reload} /></Screen>;

  const members = group.data.members;
  const s = q.data;
  const me = api.userId;

  if (!s) {
    return (
      <Screen edges={['bottom']}>{head}
        <EmptyState title={t.title} body={t.notReady} art={false} />
      </Screen>
    );
  }

  if (s.sessions === 0) {
    return (
      <Screen edges={['bottom']} onRefresh={q.reload} refreshing={q.refreshing}>{head}{picker}
        <EmptyState title={t.emptyTitle} body={week === 'this' ? t.emptyBody : t.emptyLast} art="idle" />
        {week === 'this' ? <StartWorkoutCard /> : null}
        <Text variant="footnote" color="textTertiary">{t.privacy}</Text>
      </Screen>
    );
  }

  const covered = strengthAreasCovered(s);
  const open = STRENGTH_AREAS.filter((a) => !covered.includes(a));
  const cmp = s.volumeKg != null && !ui.calm ? loadComparison(s.volumeKg) : null;
  const moments = togetherMoments(s.together, me);
  const heat = muscleHeat(s.members.map((m) => m.areas));

  return (
    <Screen edges={['bottom']} onRefresh={q.reload} refreshing={q.refreshing}>
      {head}
      {picker}

      <Card tone="accent" style={{ gap: space[2] }}>
        <Text variant="title2" accessibilityRole="header">
          {s.volumeKg != null ? t.lifted(formatLoad(s.volumeKg)) : t.workoutsTogether(s.sessions)}
        </Text>
        {cmp ? <Text variant="callout">{t.thing[cmp.thing](cmp.count.toLocaleString('en-US'))}</Text> : null}
        <Text variant="footnote" color="textSecondary">{t.trainedOf(s.people, members.length)}</Text>
        <View style={styles.stats}>
          <Stat label={t.workouts} value={String(s.sessions)} />
          <Stat label={t.sets} value={String(s.sets)} />
          <Stat label={t.time} value={t.minutes(s.minutes)} />
        </View>
        {s.volumeKg == null ? <Text variant="caption" color="textSecondary">{t.volumeHidden}</Text> : null}
      </Card>

      {moments.length > 0 ? (
        <Section eyebrow={t.togetherTitle} hint={t.togetherHint}>
          {moments.map((m) => {
            const who = peopleText(members, m.people, me);
            return (
              <View key={m.people.join() + m.at} style={styles.row} accessible accessibilityLabel={`${who}, ${dayName(m.at)}`}>
                <MomentAvatars people={m.people.map((p) => avatarOf(members, p))} size={36} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="headline">{who}</Text>
                  <Text variant="footnote" color="textSecondary">{dayName(m.at)}</Text>
                </View>
              </View>
            );
          })}
        </Section>
      ) : null}

      <Section eyebrow={t.areasTitle}>
        <Card style={{ alignItems: 'center', gap: space[2] }}>
          <BodyMap heat={heat} size={160} />
          <Text variant="callout" style={{ textAlign: 'center' }}>{t.areasLine(covered.length, STRENGTH_AREAS.length)}</Text>
          {open.length > 0 && open.length < STRENGTH_AREAS.length ? (
            <Text variant="footnote" color="textSecondary" style={{ textAlign: 'center' }}>
              {t.roomFor(open.map((a) => copy.game.muscle[a].toLowerCase()))}
            </Text>
          ) : null}
        </Card>
      </Section>

      {s.favourites.length > 0 ? (
        <Section eyebrow={t.favouritesTitle}>
          <Card style={{ gap: space[3] }}>
            {s.favourites.map((f, i) => (
              <View key={f.exerciseId} style={styles.fav}>
                <Text variant="callout" color="textTertiary" style={styles.rank}>{i + 1}</Text>
                <Text variant="callout" style={{ flex: 1 }}>{f.name}</Text>
                <Text variant="footnote" color="textSecondary">{t.favouritePeople(f.people)}</Text>
              </View>
            ))}
          </Card>
        </Section>
      ) : null}

      <Section eyebrow={t.membersTitle}>
        {s.members.map((m) => {
          const p = { ...avatarOf(members, m.userId), label: nameOf(members, m.userId, me) };
          const line = t.memberLine(m.sessions, m.sets, t.minutes(m.minutes));
          const areas = STRENGTH_AREAS.filter((a) => m.areas.includes(a)).map((a) => copy.game.muscle[a]).join(', ');
          return (
            <View key={m.userId} style={styles.row} accessible
              accessibilityLabel={[p.label, line, areas, m.bests > 0 ? t.bests(m.bests) : ''].filter(Boolean).join('. ')}>
              <Avatar name={p.name} colorIndex={p.colorIndex} avatar={p.avatar} size={40} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="headline">{p.label}</Text>
                <Text variant="footnote" color="textSecondary">{line}</Text>
                {areas ? <Text variant="caption" color="textTertiary" numberOfLines={1}>{areas}</Text> : null}
              </View>
              {m.bests > 0 ? (
                <View style={styles.best}>
                  {ui.celebrations ? <TrophyMark size={18} /> : null}
                  <Text variant="caption" color="textSecondary" style={{ fontWeight: '700' }}>{t.bests(m.bests)}</Text>
                </View>
              ) : null}
            </View>
          );
        })}
      </Section>

      <Text variant="footnote" color="textTertiary">{t.privacy}</Text>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text variant="caption" color="textSecondary">{label}</Text>
      <Text variant="headline" style={{ fontVariant: ['tabular-nums'] }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: space[3], paddingTop: space[2] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 48 },
  fav: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  rank: { width: 20, fontVariant: ['tabular-nums'] },
  best: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
