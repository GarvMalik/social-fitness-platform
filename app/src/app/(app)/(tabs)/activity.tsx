import { useCallback, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Chip } from '@/components/Controls';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/Button';
import { DemoBanner, PageHeader } from '@/components/Header';
import { ErrorState, Loading } from '@/components/Feedback';
import { FeedCard, useOptimisticReactions } from '@/components/FeedCard';
import { useApi, useAuth } from '@/lib/auth';
import { useQuery } from '@/data/query';
import type { ReactionKind } from '@/data/types';
import { copy } from '@/copy/en';
import { space } from '@/theme';

export default function Activity() {
  const api = useApi();
  const { profile } = useAuth();
  const [groupId, setGroupId] = useState<string | null>(null);
  const groups = useQuery(() => api.listGroups(), [api]);
  const feed = useQuery(() => api.feed({ groupId: groupId ?? undefined, limit: 40 }), [api, groupId]);
  const reactions = useOptimisticReactions();

  const react = useCallback(async (id: string, kind: ReactionKind) => {
    const item = feed.data?.find((f) => f.id === id);
    if (!item) return;
    reactions.apply(item, kind, { name: profile?.display_name ?? '', colorIndex: profile?.color_index ?? 0, avatar: profile?.avatar });
    try { await api.toggleReaction(id, kind); } finally { await feed.reload(); reactions.reset(); }
  }, [api, feed, reactions, profile]);

  return (
    <Screen edges={['top']} onRefresh={feed.reload} refreshing={feed.refreshing} gap={space[4]}>
      <DemoBanner />
      <PageHeader eyebrow={copy.appName} title={copy.feed.title} />
      {(groups.data?.length ?? 0) > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2] }} accessibilityRole="radiogroup" accessibilityLabel="Filter by group">
          <Chip label={copy.feed.all} selected={groupId === null} onPress={() => setGroupId(null)} />
          {groups.data!.map((g) => <Chip key={g.id} label={g.name} selected={groupId === g.id} onPress={() => setGroupId(g.id)} />)}
        </ScrollView>
      ) : null}
      {feed.loading ? <Loading /> : feed.error ? <ErrorState error={feed.error} onRetry={feed.reload} /> : (feed.data ?? []).length === 0 ? (
        <EmptyState title={copy.feed.empty} body={copy.feed.emptyBody} action={<Button label={copy.home.checkIn} icon="plus" onPress={() => router.push('/check-in')} />} />
      ) : (
        <View style={{ gap: space[4] }}>
          {feed.data!.map((item) => (
            <FeedCard key={item.id} item={reactions.view(item)} myId={api.userId} onReact={(k) => react(item.id, k)}
              onOpen={() => router.push({ pathname: '/activity/[id]', params: { id: item.id } })} />
          ))}
        </View>
      )}
    </Screen>
  );
}
