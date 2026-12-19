import { useState } from 'react';
import { View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { ListRow, RowGroup } from '@/components/Section';
import { ActionSheet, type SheetAction } from '@/components/Sheet';
import { ErrorState, Loading, confirm, useToast } from '@/components/Feedback';
import { Tag } from '@/components/FeedCard';
import { useApi } from '@/lib/auth';
import { useQuery, invalidate } from '@/data/query';
import { errorMessage } from '@/lib/errors';
import type { Member } from '@/data/types';
import { copy } from '@/copy/en';
import { space } from '@/theme';

const t = copy.members;

export default function Members() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const api = useApi();
  const toast = useToast();
  const q = useQuery(() => api.getGroup(id), [api, id]);
  const [target, setTarget] = useState<Member | null>(null);

  if (q.loading) return <Screen edges={['bottom']}><Loading /></Screen>;
  if (q.error || !q.data) return <Screen edges={['bottom']}><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  const d = q.data;
  const mine = d.myRole;

  const run = async (fn: () => Promise<void>, done: string) => {
    try { await fn(); toast({ message: done, icon: 'check' }); invalidate(); } catch (e) { toast({ message: errorMessage(e), icon: 'alert-circle' }); }
  };

  const actionsFor = (m: Member): SheetAction[] => {
    const a: SheetAction[] = [];
    if (m.user_id === api.userId) return a;
    if (mine === 'owner' && m.role === 'member') a.push({ label: t.makeAdmin, icon: 'shield', onPress: () => run(() => api.setRole(id, m.user_id, 'admin'), copy.profile.saved) });
    if (mine === 'owner' && m.role === 'admin') a.push({ label: t.removeAdmin, icon: 'shield-off', onPress: () => run(() => api.setRole(id, m.user_id, 'member'), copy.profile.saved) });
    if (mine === 'owner') a.push({ label: t.makeOwner, icon: 'award', onPress: async () => { if (await confirm(t.makeOwnerConfirm(m.display_name), t.makeOwner, false)) run(() => api.transferOwnership(id, m.user_id), copy.profile.saved); } });
    if ((mine === 'owner' && m.role !== 'owner') || (mine === 'admin' && m.role === 'member')) {
      a.push({ label: t.remove, icon: 'user-x', destructive: true, onPress: async () => { if (await confirm(t.removeConfirm(m.display_name), t.remove)) run(() => api.removeMember(id, m.user_id), copy.profile.saved); } });
    }
    a.push({ label: t.report, icon: 'flag', destructive: true, onPress: () => router.push({ pathname: '/report', params: { type: 'member', target: m.user_id, group: id } }) });
    return a;
  };

  return (
    <Screen edges={['bottom']} gap={space[4]}>
      <Stack.Screen options={{ title: t.title }} />
      <Text variant="footnote" color="textSecondary">{t.note}</Text>
      <RowGroup>
        {d.members.map((m) => {
          const isMe = m.user_id === api.userId;
          return (
            <ListRow
              key={m.user_id}
              title={isMe ? `${m.display_name} (${copy.group.you})` : m.display_name}
              leading={<Avatar name={m.display_name} colorIndex={m.color_index} avatar={m.avatar} size={40} />}
              trailing={m.role !== 'member' ? <Tag icon={m.role === 'owner' ? 'award' : 'shield'} label={m.role === 'owner' ? copy.group.owner : copy.group.admin} /> : undefined}
              onPress={isMe ? undefined : () => setTarget(m)}
              accessibilityHint={isMe ? undefined : t.actionsFor(m.display_name)}
            />
          );
        })}
      </RowGroup>
      {mine !== 'member' ? <Button label={copy.group.invite} icon="user-plus" variant="secondary" onPress={() => router.push({ pathname: '/group/[id]/invite', params: { id } })} /> : null}
      <ActionSheet
        visible={!!target} onClose={() => setTarget(null)} title={target ? t.actionsFor(target.display_name) : ''} actions={target ? actionsFor(target) : []}
        header={target ? <View style={{ alignItems: 'center', gap: space[2] }}><Avatar name={target.display_name} colorIndex={target.color_index} avatar={target.avatar} size={56} /><Text variant="headline">{target.display_name}</Text></View> : undefined}
      />
    </Screen>
  );
}
