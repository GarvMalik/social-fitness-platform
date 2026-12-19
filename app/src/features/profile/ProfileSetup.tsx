import { useState } from 'react';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { Button } from '@/components/Button';
import { Panda } from '@/components/Panda';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { errorMessage } from '@/lib/errors';
import { isDisplayName } from '@/lib/validation';
import { copy } from '@/copy/en';

export default function ProfileSetup() {
  const { refreshProfile } = useAuth();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!isDisplayName(name)) return setError(copy.errors.name);
    setBusy(true); setError(null);
    // Give each person a stable member colour from 8 options.
    const { error: e } = await supabase.rpc('upsert_profile', { p_display_name: name.trim(), p_color_index: Math.floor(Math.random() * 8) });
    setBusy(false);
    if (e) return setError(errorMessage(e));
    await refreshProfile();
  }

  return (
    <Screen footer={<Button label={copy.profile.save} onPress={save} loading={busy} />}>
      <Panda expression="happy" size={128} />
      <Text color="textSecondary">{copy.profile.welcome}</Text>
      <Text variant="title1">{copy.profile.title}</Text>
      <TextField
        label={copy.profile.name} helper={copy.profile.nameHelper} value={name} onChangeText={setName}
        maxLength={40} autoComplete="given-name" textContentType="givenName" autoFocus error={error} onSubmitEditing={save}
      />
    </Screen>
  );
}
