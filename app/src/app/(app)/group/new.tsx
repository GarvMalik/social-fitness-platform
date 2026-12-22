import { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { ColorPicker } from '@/components/GroupParts';
import { GroupProfileFields, VisibilityPicker } from '@/components/GroupProfile';
import type { GroupFocus } from '@/data/game';
import type { GroupVisibility } from '@/data/types';
import { InlineError } from '@/components/Feedback';
import { useApi } from '@/lib/auth';
import { leaveModalsTo } from '@/lib/nav';
import { invalidate } from '@/data/query';
import { errorMessage } from '@/lib/errors';
import { isGroupName } from '@/lib/validation';
import { copy } from '@/copy/en';
import { space } from '@/theme';

const t = copy.newGroup;

export default function NewGroup() {
  const api = useApi();
  const [name, setName] = useState('');
  const [colorIndex, setColorIndex] = useState(() => Math.floor(Math.random() * 8));
  const [visibility, setVisibility] = useState<GroupVisibility>('private');
  const [focus, setFocus] = useState<GroupFocus>('gym');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async () => {
    if (!isGroupName(name)) return setError(copy.errors.groupName);
    setBusy(true); setError(null);
    try {
      const id = await api.createGroup({ name, colorIndex, visibility, focus, description });
      invalidate();
      leaveModalsTo({ pathname: '/group/[id]', params: { id } });
    } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  };

  return (
    <Screen edges={['bottom']} footer={<Button label={t.create} icon="plus" onPress={create} loading={busy} />}>
      <View style={{ gap: space[2] }}>
        <Text variant="title1">{t.title}</Text>
        <Text color="textSecondary">{t.lead}</Text>
      </View>
      <InlineError message={error} />
      <TextField label={t.name} helper={t.nameHelper} value={name} onChangeText={setName} maxLength={50} returnKeyType="done" />
      <View style={{ gap: space[2] }}>
        <Text variant="footnote" color="textSecondary">{t.color}</Text>
        <ColorPicker value={colorIndex} onChange={setColorIndex} label={t.color} />
      </View>
      <View style={{ gap: space[2] }}>
        <Text variant="footnote" color="textSecondary">{copy.visibility.title}</Text>
        <VisibilityPicker value={visibility} onChange={setVisibility} />
        {visibility === 'public' ? <Text variant="footnote" color="textSecondary">{copy.visibility.goingPublic}</Text> : null}
      </View>
      <GroupProfileFields focus={focus} onFocus={setFocus} description={description} onDescription={setDescription} />
    </Screen>
  );
}
