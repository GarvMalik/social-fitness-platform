import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { TextField } from '@/components/TextField';
import { PandaSays } from '@/components/Mascot';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState, InlineError, Loading, useToast } from '@/components/Feedback';
import { Tag } from '@/components/FeedCard';
import { ModeIcon } from '@/components/GameParts';
import { useApi } from '@/lib/auth';
import { invalidate, useQuery } from '@/data/query';
import { errorMessage } from '@/lib/errors';
import { FOCUSES, type GroupFocus } from '@/data/game';
import type { PublicGroup } from '@/data/types';
import { copy } from '@/copy/en';
import { memberColor, radius, space, useTheme } from '@/theme';

const t = copy.discover;

/** Public groups: browse, read what they are about, join with one tap. Only what the group chose to show. */
export default function Discover() {
  const api = useApi();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [focus, setFocus] = useState<GroupFocus | null>(null);
  const [joining, setJoining] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const q = useQuery(() => api.discoverGroups(query, focus), [api, query, focus]);

  const join = async (g: PublicGroup) => {
    setJoining(g.id); setError(null);
    try {
      const id = await api.joinPublicGroup(g.id);
      invalidate();
      toast({ message: t.joinedToast(g.name), icon: 'check' });
      router.push({ pathname: '/group/[id]', params: { id } });
    } catch (e) { setError(errorMessage(e)); } finally { setJoining(null); }
  };

  return (
    <Screen edges={['bottom']} gap={space[4]} onRefresh={q.reload} refreshing={q.refreshing}>
      <Stack.Screen options={{ title: '' }} />
      <View style={{ gap: space[2] }}>
        <Text variant="title1">{t.title}</Text>
        <Text color="textSecondary">{t.lead}</Text>
      </View>
      <PandaSays mood="think" text={copy.panu.discover} size={64} />
      <TextField label={t.search} value={query} onChangeText={setQuery} placeholder={t.search} returnKeyType="search" autoCorrect={false} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} accessibilityRole="radiogroup" accessibilityLabel={copy.visibility.focus}>
        <Chip label={t.all} selected={focus === null} onPress={() => setFocus(null)} />
        {FOCUSES.filter((f) => f !== 'mixed').map((f) => <Chip key={f} label={copy.focus[f]} selected={focus === f} onPress={() => setFocus(f)} />)}
      </ScrollView>
      <InlineError message={error} />
      {q.loading && !q.data ? <Loading /> : q.error ? <ErrorState error={q.error} onRetry={q.reload} /> : (q.data ?? []).length === 0 ? (
        <EmptyState title={t.empty} body={t.emptyBody} art="think" />
      ) : q.data!.map((g) => <PublicGroupCard key={g.id} group={g} busy={joining === g.id} onJoin={() => join(g)} />)}
      <Card tone="muted">
        <View style={styles.row}>
          <Icon name="shield" size="md" color="textSecondary" />
          <Text variant="footnote" color="textSecondary" style={{ flex: 1 }}>{t.privacy}</Text>
        </View>
      </Card>
    </Screen>
  );
}

function PublicGroupCard({ group, busy, onJoin }: { group: PublicGroup; busy: boolean; onJoin: () => void }) {
  const { memberColors, color } = useTheme();
  return (
    <Card>
      <View style={styles.row}>
        <View style={[styles.mark, { backgroundColor: memberColor(memberColors, group.color_index) }]}>
          <Text variant="title2" style={{ color: color.surface }}>{group.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="headline" numberOfLines={2}>{group.name}</Text>
          <Text variant="footnote" color="textSecondary">{`${copy.focus[group.focus]} · ${t.members(group.member_count)}`}</Text>
        </View>
      </View>
      {group.description ? <Text variant="callout" color="textSecondary">{group.description}</Text> : null}
      <View style={styles.foot}>
        <View style={[styles.row, { flex: 1, gap: space[1] }]}>
          {group.goal_mode ? <ModeIcon mode={group.goal_mode} /> : <Icon name="pause-circle" size={16} color="textTertiary" />}
          <Text variant="footnote" color="textSecondary" numberOfLines={1} style={{ flex: 1 }}>
            {group.season_name && group.goal_mode ? `${group.season_name} · ${copy.game.modes.items[group.goal_mode].short}` : t.noSeason}
          </Text>
        </View>
        {group.is_member ? (
          <View style={styles.row}>
            <Tag icon="check" label={t.joined} tone="success" />
            <Button label={t.open} size="sm" variant="quiet" onPress={() => router.push({ pathname: '/group/[id]', params: { id: group.id } })} />
          </View>
        ) : <Button label={t.join} icon="user-plus" size="sm" variant="secondary" loading={busy} onPress={onJoin} accessibilityHint={group.name} />}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  mark: { width: 48, height: 48, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  chips: { gap: space[2], paddingRight: space[4] },
  foot: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
});
