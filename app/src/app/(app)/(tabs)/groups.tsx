import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { AvatarStack } from '@/components/Avatar';
import { Icon } from '@/components/Icon';
import { Weave } from '@/components/Weave';
import { EmptyState } from '@/components/EmptyState';
import { DemoBanner, PageHeader } from '@/components/Header';
import { ErrorState, Loading } from '@/components/Feedback';
import { Tag } from '@/components/FeedCard';
import { useApi } from '@/lib/auth';
import { useQuery } from '@/data/query';
import type { GroupSummary } from '@/data/types';
import { copy } from '@/copy/en';
import { memberColor, radius, space, useTheme } from '@/theme';

export default function Groups() {
  const api = useApi();
  const groups = useQuery(() => api.listGroups(), [api]);
  const { color } = useTheme();
  return (
    <Screen edges={['top']} onRefresh={groups.reload} refreshing={groups.refreshing} gap={space[4]}>
      <DemoBanner />
      <PageHeader eyebrow={copy.appName} title={copy.groups.title} />
      {groups.loading ? <Loading /> : groups.error ? <ErrorState error={groups.error} onRetry={groups.reload} /> : (groups.data ?? []).length === 0 ? (
        <EmptyState title={copy.home.noGroupsHero} body={copy.home.empty} art="wave" />
      ) : (
        groups.data!.map((g) => <GroupCard key={g.id} group={g} />)
      )}
      <Card tone="accent" onPress={() => router.push('/discover')} accessibilityLabel={`${copy.discover.entry}. ${copy.discover.lead}`}>
        <View style={styles.row}>
          <View style={[styles.mark, { backgroundColor: color.accent }]}><Icon name="globe" size={24} color="onAccent" /></View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="headline">{copy.discover.entry}</Text>
            <Text variant="footnote" color="textSecondary">{copy.discover.lead}</Text>
          </View>
          <Icon name="chevron-right" size="md" color="textTertiary" />
        </View>
      </Card>
      <View style={styles.actions}>
        <Button label={copy.home.create} icon="plus" variant="secondary" onPress={() => router.push('/group/new')} />
        <Button label={copy.home.join} icon="log-in" variant="quiet" onPress={() => router.push('/join')} />
      </View>
    </Screen>
  );
}

function GroupCard({ group }: { group: GroupSummary }) {
  const { memberColors, color } = useTheme();
  const s = group.season;
  const status = s ? `${copy.game.modes.items[s.goal_mode].short} · ${copy.home.weekOf(Math.max(1, Math.min(group.currentWeek ?? 1, s.weeks)), s.weeks)} · ${copy.groups.strongSoFar(group.strongWeeks, s.target_strong_weeks)}` : copy.groups.noSeason;
  return (
    <Card onPress={() => router.push({ pathname: '/group/[id]', params: { id: group.id } })} accessibilityLabel={`${group.name}, ${copy.home.members(group.member_count)}, ${status}`}>
      <View style={styles.row}>
        <View style={[styles.mark, { backgroundColor: memberColor(memberColors, group.color_index) }]}>
          <Text variant="title2" style={{ color: color.surface }}>{group.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="headline" numberOfLines={1}>{group.name}</Text>
          <Text variant="footnote" color="textSecondary" numberOfLines={2}>{status}</Text>
        </View>
        <Icon name="chevron-right" size="md" color="textTertiary" />
      </View>
      {s ? (
        <Weave mode={s.goal_mode} members={group.members} memberWeeks={group.memberWeeks} weeks={group.weeks} totalWeeks={s.weeks} current={group.currentWeek} compact />
      ) : null}
      {/* Wraps on small phones so the role and public tags are never cut (audit DA-005). */}
      <View style={[styles.row, styles.foot]}>
        <AvatarStack people={group.members.map((m) => ({ name: m.display_name, colorIndex: m.color_index, avatar: m.avatar }))} size={28} max={6} />
        <Text variant="footnote" color="textSecondary" style={styles.count}>{copy.home.members(group.member_count)}</Text>
        {group.visibility === 'public' ? <Tag icon="globe" label={copy.visibility.badge} tone="accent" /> : null}
        {group.role !== 'member' ? <Tag icon="shield" label={group.role === 'owner' ? copy.group.owner : copy.group.admin} /> : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  mark: { width: 48, height: 48, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  actions: { gap: space[2] },
  foot: { flexWrap: 'wrap', rowGap: space[2] },
  count: { flexGrow: 1, flexShrink: 1, minWidth: 72 },
});
