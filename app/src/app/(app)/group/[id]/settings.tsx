import { useState } from 'react';
import { View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { ColorPicker } from '@/components/GroupParts';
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
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);


  if (q.loading) return <Screen edges={['bottom']}><Loading /></Screen>;
  if (q.error || !q.data) return <Screen edges={['bottom']}><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  const admin = q.data.myRole !== 'member';
  const name = nameEdit ?? q.data.group.name;
  const colorIndex = colorEdit ?? q.data.group.color_index;

  const save = async () => {
    if (!isGroupName(name)) return setError(copy.errors.groupName);
    setBusy(true); setError(null);
    try { await api.updateGroup(id, name, colorIndex); invalidate(); toast({ message: copy.profile.saved, icon: 'check' }); } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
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
          <Button label={copy.common.save} onPress={save} loading={busy} />
        </View>
      ) : (
        <Text variant="title2">{q.data.group.name}</Text>
      )}
      <Section>
        <RowGroup>
          <ListRow icon="users" title={copy.group.members} value={String(q.data.members.length)} onPress={() => router.push({ pathname: '/group/[id]/members', params: { id } })} />
          {admin ? <ListRow icon="user-plus" title={copy.group.invite} onPress={() => router.push({ pathname: '/group/[id]/invite', params: { id } })} /> : null}
        </RowGroup>
        <RowGroup>
          <ListRow icon="log-out" title={copy.group.leave} destructive chevron={false} onPress={leave} />
        </RowGroup>
      </Section>
    </Screen>
  );
}
