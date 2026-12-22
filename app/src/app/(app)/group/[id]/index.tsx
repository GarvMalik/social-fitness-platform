import { StyleSheet, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button, IconButton } from '@/components/Button';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { EmptyState } from '@/components/EmptyState';
import { ListRow, RowGroup, Section } from '@/components/Section';
import { ErrorState, Loading } from '@/components/Feedback';
import { MemberWeekList, MilestoneGrid, QuestCard } from '@/components/GroupParts';
import { Weave, WeaveLegend } from '@/components/Weave';
import { FeedCard, useOptimisticReactions } from '@/components/FeedCard';
import { useApi, useAuth } from '@/lib/auth';
import { useQuery } from '@/data/query';
import { BodyMap } from '@/components/BodyMap';
import { CabinCard } from '@/components/GameParts';
import { TrainingTogetherCard } from '@/components/TrainingParts';
import { muscleHeat } from '@/data/game';
import { useGameUi } from '@/lib/prefs';
import { formatDay, membersNeededForStrong, milestones, sessionsToGo } from '@/data/season';
import type { ReactionKind } from '@/data/types';
import { copy } from '@/copy/en';
import { memberColor, radius, space, useTheme } from '@/theme';

const t = copy.group;

export default function GroupHome() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const api = useApi();
  const { profile } = useAuth();
  const { memberColors, color } = useTheme();
  const q = useQuery(() => api.getGroup(id), [api, id]);
  const feed = useQuery(() => api.feed({ groupId: id, limit: 5 }), [api, id]);
  const reactions = useOptimisticReactions();
  const ui = useGameUi();

  const header = (
    <Stack.Screen options={{
      title: '',
      headerRight: () => (
        <View style={styles.row}>
          <IconButton icon="message-circle" label={copy.chat.entry} onPress={() => router.push({ pathname: '/group/[id]/chat', params: { id } })} />
          <IconButton icon="settings" label={t.settings} onPress={() => router.push({ pathname: '/group/[id]/settings', params: { id } })} />
        </View>
      ),
    }} />
  );
  if (q.loading) return <Screen edges={['bottom']}>{header}<Loading /></Screen>;
  if (q.error || !q.data) return <Screen edges={['bottom']}>{header}<ErrorState error={q.error} onRetry={q.reload} /></Screen>;

  const d = q.data;
  const admin = d.myRole !== 'member';
  const s = d.season;
  const cw = d.currentWeek;
  const running = s && cw !== null && cw >= 1 && cw <= s.weeks;
  const status = running ? d.weeks.find((w) => w.week === cw) ?? null : null;
  const mine = running ? d.memberWeeks.find((m) => m.user_id === api.userId && m.week === cw) : undefined;
  const need = running ? membersNeededForStrong(status, s!.threshold_pct) : 0;
  const mode = s?.goal_mode ?? 'commitment';
  const weekHeat = running ? muscleHeat(d.memberWeeks.filter((m) => m.week === cw).map((m) => m.muscles)) : {};
  const hero = !s ? null : cw !== null && cw < 1 ? t.heroNotStarted(formatDay(s.starts_on)) : !running ? t.heroEnded
    : status?.full_week ? t.heroFull : status?.strong ? t.heroStrong : status && status.expected > 0 ? t.heroNeed(need) : copy.home.noCommitHero;

  const react = async (aid: string, kind: ReactionKind) => {
    const item = feed.data?.find((f) => f.id === aid);
    if (!item) return;
    reactions.apply(item, kind, { name: profile?.display_name ?? '', colorIndex: profile?.color_index ?? 0, avatar: profile?.avatar });
    try { await api.toggleReaction(aid, kind); } finally { await feed.reload(); reactions.reset(); }
  };

  return (
    <Screen edges={['bottom']} onRefresh={() => { q.reload(); feed.reload(); }} refreshing={q.refreshing}>
      {header}
      <View style={styles.title}>
        <View style={[styles.mark, { backgroundColor: memberColor(memberColors, d.group.color_index) }]}>
          <Text variant="title1" style={{ color: color.surface }}>{d.group.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="eyebrow" color="textTertiary">{s ? `${s.name}${running ? ` · ${t.seasonEyebrow(cw!, s.weeks)}` : ''}` : copy.home.members(d.members.length)}</Text>
          <Text variant="title1">{d.group.name}</Text>
          {d.group.visibility === 'public' ? (
            <View style={[styles.pill, { backgroundColor: color.accentSubtle }]}>
              <Icon name="globe" size={12} color="accent" />
              <Text variant="caption" color="accent" style={{ fontWeight: '700' }}>{copy.visibility.badge}</Text>
            </View>
          ) : null}
        </View>
      </View>

      {!s ? (
        <EmptyState
          title={t.noSeasonTitle} body={admin ? t.noSeasonBodyAdmin : t.noSeasonBodyMember} art="happy"
          action={admin ? <Button label={copy.home.startSeason} icon="play" onPress={() => router.push({ pathname: '/group/[id]/season-new', params: { id } })} /> : undefined}
        />
      ) : (
        <>
          {/* While a week is running the quest card says it all; the hero is for before and after the season. */}
          {!running ? <Text variant="hero">{hero}</Text> : null}
          {running ? <QuestCard season={s} week={cw!} status={status} members={d.members} memberWeeks={d.memberWeeks} /> : null}

          {running ? (
            <Card tone={mine?.met ? 'success' : 'surface'} onPress={() => router.push({ pathname: '/group/[id]/commitment', params: { id } })}
              accessibilityLabel={`${t.yourCommitment}: ${mine?.commitment ? t.perWeek(mine.commitment) : mode === 'commitment' ? copy.group.memberStatus.uncommitted : t.goalOptional}. ${t.change}`}>
              <View style={styles.row}>
                <View style={[styles.goalIcon, { backgroundColor: color.accentSubtle }]}><Icon name={mine?.paused ? 'moon' : 'target'} size={22} color="accent" /></View>
                <View style={{ flex: 1 }}>
                  <Text variant="footnote" color="textSecondary">{t.yourCommitment}</Text>
                  <Text variant="headline">{mine?.paused ? copy.group.memberStatus.paused : mine?.commitment ? t.perWeek(mine.commitment) : mode === 'commitment' ? copy.group.memberStatus.uncommitted : mine?.met ? copy.group.memberStatus.met : copy.game.modes.items[mode].short}</Text>
                  {!mine?.paused && mine?.commitment ? <Text variant="footnote" color="textSecondary">{copy.home.toGo(sessionsToGo(mine, mode))}</Text> : null}
                  {!mine?.paused && !mine?.commitment && mode !== 'commitment' ? <Text variant="footnote" color="textSecondary">{t.goalOptional}</Text> : null}
                </View>
                <Text variant="callout" color="accent" style={{ fontWeight: '700' }}>{t.change}</Text>
              </View>
            </Card>
          ) : null}

          {running ? (
            <Section eyebrow={t.thisWeek} action={{ label: t.members, onPress: () => router.push({ pathname: '/group/[id]/members', params: { id } }) }}>
              <MemberWeekList members={d.members} memberWeeks={d.memberWeeks} week={cw!} myId={api.userId} mode={mode} />
            </Section>
          ) : null}

          {running ? (
            <Section eyebrow={copy.game.body.groupWeek} hint={copy.game.body.covered(status?.muscles.length ?? 0, 8)}>
              <Card><BodyMap heat={weekHeat} size={170} /></Card>
            </Section>
          ) : null}

          <Section eyebrow={t.weave} action={{ label: t.viewSeason, onPress: () => router.push({ pathname: '/group/[id]/season', params: { id } }) }}>
            <Card>
              <Text variant="footnote" color="textSecondary">{t.weaveHelp}</Text>
              <Weave mode={s.goal_mode} members={d.members} memberWeeks={d.memberWeeks} weeks={d.weeks} totalWeeks={s.weeks} current={cw}
                onWeekPress={(w) => router.push({ pathname: '/group/[id]/week/[week]', params: { id, week: String(w) } })} />
              <WeaveLegend />
            </Card>
          </Section>

          <Section eyebrow={t.milestones}>
            <MilestoneGrid items={milestones(s, d.weeks, cw)} />
          </Section>
        </>
      )}

      <TrainingTogetherCard groupId={id} members={d.members} />

      {ui.cabin ? <CabinCard points={d.totalPoints} /> : null}

      <Section eyebrow={t.recent}>
        {(feed.data ?? []).length === 0 ? <Text color="textSecondary">{t.noRecent}</Text> : feed.data!.map((item) => (
          <FeedCard key={item.id} item={reactions.view(item)} myId={api.userId} onReact={(k) => react(item.id, k)}
            onOpen={() => router.push({ pathname: '/activity/[id]', params: { id: item.id } })} />
        ))}
      </Section>

      <RowGroup>
        {admin ? <ListRow icon="user-plus" title={t.invite} subtitle={t.inviteHelper} onPress={() => router.push({ pathname: '/group/[id]/invite', params: { id } })} /> : null}
        <ListRow icon="message-circle" title={copy.chat.entry} onPress={() => router.push({ pathname: '/group/[id]/chat', params: { id } })} />
        <ListRow icon="users" title={t.members} value={String(d.members.length)} onPress={() => router.push({ pathname: '/group/[id]/members', params: { id } })} />
        {s ? <ListRow icon="calendar" title={t.viewSeason} onPress={() => router.push({ pathname: '/group/[id]/season', params: { id } })} /> : null}
        <ListRow icon="settings" title={t.settings} onPress={() => router.push({ pathname: '/group/[id]/settings', params: { id } })} />
      </RowGroup>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  mark: { width: 56, height: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: space[2], paddingVertical: 2, borderRadius: radius.full },
  goalIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
