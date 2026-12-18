import { useState } from 'react';
import { View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { ColorPicker } from '@/components/GroupParts';
import { GroupProfileFields, VisibilityPicker } from '@/components/GroupProfile';
import type { GroupFocus } from '@/data/game';
import type { GroupVisibility } from '@/data/types';
import { ListRow, RowGroup, Section } from '@/components/Section';
import { ErrorState, InlineError, Loading, confirm, useToast } from '@/components/Feedback';
import { useApi } from '@/lib/auth';
import { useQuery, invalidate } from '@/data/query';
import { errorMessage } from '@/lib/errors';
import { isGroupName } from '@/lib/validation';
import { copy } from '@/copy/en';
import { space } from '@/theme';

export default function GroupSettings() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const api = useApi();
  const toast = useToast();
  const q = useQuery(() => api.getGroup(id), [api, id]);
  const [nameEdit, setName] = useState<string | null>(null);
  const [colorEdit, setColorIndex] = useState<number | null>(null);
  const [visEdit, setVisibility] = useState<GroupVisibility | null>(null);
  const [focusEdit, setFocus] = useState<GroupFocus | null>(null);
  const [descEdit, setDescription] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);


  if (q.loading) return <Screen edges={['bottom']}><Loading /></Screen>;
  if (q.error || !q.data) return <Screen edges={['bottom']}><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  const admin = q.data.myRole !== 'member';
  const name = nameEdit ?? q.data.group.name;
  const colorIndex = colorEdit ?? q.data.group.color_index;
  const owner = q.data.myRole === 'owner';
  const visibility = visEdit ?? q.data.group.visibility;
  const focus = focusEdit ?? q.data.group.focus;
  const description = descEdit ?? q.data.group.description ?? '';

  const save = async () => {
    if (!isGroupName(name)) return setError(copy.errors.groupName);
    setBusy(true); setError(null);
    try {
      await api.updateGroup(id, name, colorIndex);
      await api.updateGroupProfile(id, { description, focus, visibility });
      invalidate(); toast({ message: copy.profile.saved, icon: 'check' }); } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  };
  const leave = async () => {
    if (!(await confirm(copy.group.leaveConfirm, copy.group.leave))) return;
    try { await api.leaveGroup(id); invalidate(); router.dismissTo('/'); } catch (e) { setError(errorMessage(e)); }
  };

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: copy.group.settings }} />
      <InlineError message={error} />
      {admin ? (
        <View style={{ gap: space[4] }}>
          <TextField label={copy.newGroup.name} value={name} onChangeText={setName} maxLength={50} />
          <View style={{ gap: space[2] }}>
            <Text variant="footnote" color="textSecondary">{copy.newGroup.color}</Text>
            <ColorPicker value={colorIndex} onChange={setColorIndex} label={copy.newGroup.color} />
          </View>
          <GroupProfileFields focus={focus} onFocus={setFocus} description={description} onDescription={setDescription} />
          <View style={{ gap: space[2] }}>
            <Text variant="footnote" color="textSecondary">{copy.visibility.title}</Text>
            <VisibilityPicker value={visibility} onChange={setVisibility} disabled={!owner} />
            <Text variant="footnote" color="textSecondary">{!owner ? copy.visibility.ownerOnly : visibility === 'public' ? copy.visibility.goingPublic : copy.visibility.private.body}</Text>
          </View>
          <Button label={copy.common.save} onPress={save} loading={busy} />
        </View>
      ) : (
        <View style={{ gap: space[2] }}>
          <Text variant="title2">{q.data.group.name}</Text>
          {q.data.group.description ? <Text color="textSecondary">{q.data.group.description}</Text> : null}
          <Text variant="footnote" color="textTertiary">{`${copy.focus[q.data.group.focus]} · ${copy.visibility[q.data.group.visibility].title}`}</Text>
        </View>
      )}
      <Section>
        <RowGroup>
          <ListRow icon="users" title={copy.group.members} value={String(q.data.members.length)} onPress={() => router.push({ pathname: '/group/[id]/members', params: { id } })} />
          <ListRow icon="message-circle" title={copy.chat.entry} onPress={() => router.push({ pathname: '/group/[id]/chat', params: { id } })} />
          {admin ? <ListRow icon="user-plus" title={copy.group.invite} onPress={() => router.push({ pathname: '/group/[id]/invite', params: { id } })} /> : null}
        </RowGroup>
        <RowGroup>
          <ListRow icon="log-out" title={copy.group.leave} destructive chevron={false} onPress={leave} />
        </RowGroup>
      </Section>
    </Screen>
  );
}
