import { useState } from 'react';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { Button } from '@/components/Button';
import { supabase } from '@/lib/supabase';
import { errorMessage } from '@/lib/errors';
import { isGroupName } from '@/lib/validation';
import { copy } from '@/copy/en';

const t = copy.newGroup;

export default function NewGroup() {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function create() {
    if (!isGroupName(name)) return setError(copy.errors.groupName);
    setBusy(true); setError(null);
    const { data, error: e } = await supabase.rpc('create_group', { p_name: name.trim(), p_color_index: Math.floor(Math.random() * 8) });
    setBusy(false);
    if (e) return setError(errorMessage(e));
    router.replace(`/group/${data as string}`);
  }

  return (
    <Screen footer={<Button label={t.create} onPress={create} loading={busy} />}>
      <Text variant="title1">{t.title}</Text>
      <TextField label={t.name} helper={t.nameHelper} value={name} onChangeText={setName} maxLength={50} autoFocus error={error} onSubmitEditing={create} />
    </Screen>
  );
}
