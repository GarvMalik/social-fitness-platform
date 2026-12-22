import { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Avatar, AvatarStack } from '@/components/Avatar';
import { Icon } from '@/components/Icon';
import { ProgressRing } from '@/components/Progress';
import { Section } from '@/components/Section';
import { EmptyState } from '@/components/EmptyState';
import { DemoBanner } from '@/components/Header';
import { ErrorState, Loading } from '@/components/Feedback';
import { QuestCard } from '@/components/GroupParts';
import { FeedCard, useOptimisticReactions } from '@/components/FeedCard';
import { PandaSays, usePandaLine } from '@/components/Mascot';
import { OutboxNotice, StartWorkoutCard } from '@/components/WorkoutParts';
import { LiveNowCard } from '@/components/LiveParts';
import type { PandaMood } from '@/components/Panda';
import { useGameUi, usePrefs } from '@/lib/prefs';
import { useApi, useAuth } from '@/lib/auth';
import { useQuery, invalidate } from '@/data/query';
import { sessionsToGo } from '@/data/season';
import type { GroupSummary, ReactionKind } from '@/data/types';
import { copy } from '@/copy/en';
import { space, useTheme, radius } from '@/theme';

const t = copy.home;

export default function Home() {
  const api = useApi();
  const { profile } = useAuth();
  const groups = useQuery(() => api.listGroups(), [api]);
  const feed = useQuery(() => api.feed({ limit: 3 }), [api]);
  const reactions = useOptimisticReactions();
  const me = useMemo(() => ({ name: profile?.display_name ?? '', colorIndex: profile?.color_index ?? 0, avatar: profile?.avatar }), [profile]);

  const react = useCallback(async (id: string, kind: ReactionKind) => {
    const item = feed.data?.find((f) => f.id === id);
    if (!item) return;
    reactions.apply(item, kind, me);
    try { await api.toggleReaction(id, kind); } finally { await feed.reload(); reactions.reset(); }
  }, [api, feed, reactions, me]);

  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  if (groups.loading) return <Screen><Loading /></Screen>;
  if (groups.error) return <Screen><ErrorState error={groups.error} onRetry={groups.reload} /></Screen>;
  const list = groups.data ?? [];
  const withSeason = list.filter((g) => g.season && g.currentWeek !== null && g.currentWeek >= 1 && g.currentWeek <= g.season.weeks);
  // Your part this week: the group where you have the most left to do (a check-in counts for all of them).
  const focus = [...withSeason].sort((a, b) => sessionsToGo(b.myWeek, b.season!.goal_mode) - sessionsToGo(a.myWeek, a.season!.goal_mode))[0];

  return (
    <Screen edges={['top']} onRefresh={() => { invalidate(); }} refreshing={groups.refreshing}>
      <DemoBanner />
      <View style={styles.top}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="eyebrow" color="textTertiary">{today}</Text>
          <Text variant="title1">{t.greeting(profile?.display_name ?? '')}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={copy.tabs.you} onPress={() => router.push('/you')} hitSlop={8}>
          <Avatar name={profile?.display_name ?? '?'} colorIndex={profile?.color_index ?? 0} avatar={profile?.avatar} size={44} />
        </Pressable>
      </View>

      {list.length === 0 ? (
        <EmptyState
          title={t.noGroupsHero} body={t.empty} art="wave"
          action={<>
            <Button label={t.create} icon="plus" onPress={() => router.push('/group/new')} />
            <Button label={t.join} variant="secondary" icon="log-in" onPress={() => router.push('/join')} />
          </>}
        />
      ) : (
        <>
          <PanuLine focus={focus} />
          <Hero focus={focus} />
          <LiveNowCard hint={copy.workout.live.nowHint} />
          {withSeason.map((g) => (
            <QuestCard key={g.id} season={g.season!} week={g.currentWeek!} status={g.thisWeek} members={g.members} memberWeeks={g.memberWeeksNow}
              onPress={() => router.push({ pathname: '/group/[id]', params: { id: g.id } })} />
          ))}
          {list.filter((g) => !withSeason.includes(g)).map((g) => <NoSeasonCard key={g.id} group={g} />)}
        </>
      )}

      <StartWorkoutCard />
      <OutboxNotice />

      {feed.data && feed.data.length > 0 ? (
        <Section eyebrow={t.recent} action={{ label: t.seeAll, onPress: () => router.push('/activity') }}>
          {feed.data.map((item) => (
            <FeedCard key={item.id} item={reactions.view(item)} myId={api.userId} onReact={(k) => react(item.id, k)}
              onOpen={() => router.push({ pathname: '/activity/[id]', params: { id: item.id } })} />
          ))}
        </Section>
      ) : null}
    </Screen>
  );
}

/** Panu's line for the week: kind, short, never a nag. Mood follows the state and the activity you log most. */
function PanuLine({ focus }: { focus: GroupSummary | undefined }) {
  const ui = useGameUi();
  const [prefs] = usePrefs();
  const mw = focus?.myWeek;
  const mode = focus?.season?.goal_mode ?? 'commitment';
  const goal = mw ? mw.commitment ?? (mode === 'commitment' ? null : 1) : null;
  const L = copy.panu.lines;
  const moving: PandaMood = prefs.lastActivity === 'gym' ? 'lift' : prefs.lastActivity === 'yoga' ? 'zen'
    : ['run', 'walk', 'cycle', 'sport'].includes(prefs.lastActivity ?? '') ? 'run' : 'happy';
  const [mood, lines]: [PandaMood, readonly string[]] =
    !focus ? ['wave', L.noSeason]
    : mw?.paused ? ['sleep', L.rest]
    : !mw || goal === null ? ['think', L.noGoal]
    : mw.met ? [ui.celebrations ? 'proud' : 'happy', L.done]
    : focus.thisWeek?.strong ? ['happy', L.strong]
    : [moving, L.toGo];
  const text = usePandaLine(lines);
  const small = useWindowDimensions().width < 360;
  return <PandaSays mood={mood} text={text} size={small ? 56 : 80} />;
}

/** "One answer first": a single sentence about your week, the ring, and the next action. */
function Hero({ focus }: { focus: GroupSummary | undefined }) {
  // Small phones (under 360 pt wide): a step smaller, so the action stays above the fold (audit DA-002).
  const compact = useWindowDimensions().width < 360;
  const { color } = useTheme();
  if (!focus) {
    return (
      <Card tone="accent" style={{ gap: space[4] }}>
        <Text variant="hero">{t.noSeasonHero}</Text>
        <Text color="textSecondary">{t.waitingSeason}</Text>
        <Button label={t.checkIn} icon="plus" onPress={() => router.push('/check-in')} />
      </Card>
    );
  }
  const mw = focus.myWeek;
  const mode = focus.season?.goal_mode ?? 'commitment';
  const goal = mw ? mw.commitment ?? (mode === 'commitment' ? null : 1) : null;
  const toGo = sessionsToGo(mw, mode);
  const rest = !!mw?.paused;
  const noGoal = !mw || goal === null;
  const done = !noGoal && !rest && mw!.met;
  const sentence = rest ? t.restHero : noGoal ? t.noCommitHero : done ? t.doneHero : t.togoHero(toGo);
  return (
    <Card tone={done ? 'celebrate' : 'accent'} style={{ gap: space[4] }}>
      <View style={styles.heroRow}>
        <View style={{ flex: 1, gap: space[2] }}>
          <Text variant="eyebrow" color="textSecondary">{`${t.yourPart} · ${t.weekOf(focus.currentWeek!, focus.season!.weeks)}`}</Text>
          <Text variant={compact ? 'title1' : 'hero'} accessibilityRole="header">{sentence}</Text>
        </View>
        {!noGoal && !rest ? (
          <ProgressRing value={mw!.counted} max={goal!} size={compact ? 72 : 92} stroke={compact ? 9 : 11} tone={done ? 'celebrate' : 'accent'}>
            {done ? <Icon name="check" size={34} color="text" /> : (
              <View style={{ alignItems: 'center' }}>
                <Text variant="stat" style={{ lineHeight: 30 }}>{mw!.counted}</Text>
                <Text variant="caption" color="textSecondary">{`of ${goal}`}</Text>
              </View>
            )}
          </ProgressRing>
        ) : (
          <View style={[styles.restIcon, { backgroundColor: color.surface }]}><Icon name={rest ? 'moon' : 'target'} size={34} color="accent" /></View>
        )}
      </View>
      {noGoal ? (
        <Button label={t.commit} icon="target" onPress={() => router.push({ pathname: '/group/[id]/commitment', params: { id: focus.id } })} />
      ) : (
        <Button label={t.checkIn} icon="plus" variant={done ? 'secondary' : 'primary'} onPress={() => router.push('/check-in')} />
      )}
      {focus.season ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`${focus.name}: ${copy.groups.strongSoFar(focus.strongWeeks, focus.season.target_strong_weeks)}`} onPress={() => router.push({ pathname: '/group/[id]', params: { id: focus.id } })} style={[styles.weaveBox, { backgroundColor: color.surface }]}>
          <View style={{ flex: 1 }}>
            <Text variant="footnote" style={{ fontWeight: '700' }} numberOfLines={1}>{focus.name}</Text>
            <Text variant="caption" color="textSecondary">{copy.groups.strongSoFar(focus.strongWeeks, focus.season.target_strong_weeks)}</Text>
          </View>
          <Icon name="chevron-right" size="md" color="textTertiary" />
        </Pressable>
      ) : null}
    </Card>
  );
}

function NoSeasonCard({ group }: { group: GroupSummary }) {
  const admin = group.role !== 'member';
  return (
    <Card>
      <Pressable accessibilityRole="button" accessibilityLabel={`${group.name}, ${copy.groups.noSeason}`} onPress={() => router.push({ pathname: '/group/[id]', params: { id: group.id } })} style={styles.heroRow}>
        <View style={{ flex: 1 }}>
          <Text variant="headline">{group.name}</Text>
          <Text variant="footnote" color="textSecondary">{`${t.members(group.member_count)} · ${copy.groups.noSeason}`}</Text>
        </View>
        <AvatarStack people={group.members.map((m) => ({ name: m.display_name, colorIndex: m.color_index, avatar: m.avatar }))} size={30} />
      </Pressable>
      {admin ? <Button label={t.startSeason} size="sm" variant="secondary" icon="play" onPress={() => router.push({ pathname: '/group/[id]/season-new', params: { id: group.id } })} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  restIcon: { width: 80, height: 80, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  weaveBox: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], borderRadius: radius.md },
});
