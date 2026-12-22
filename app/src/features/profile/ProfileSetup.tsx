import { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { Button } from '@/components/Button';
import { Avatar } from '@/components/Avatar';
import { ColorPicker } from '@/components/GroupParts';
import { useApi, useAuth } from '@/lib/auth';
import { errorMessage } from '@/lib/errors';
import { isDisplayName } from '@/lib/validation';
import { copy } from '@/copy/en';
import { space } from '@/theme';

/** First-run profile: name and thread colour. Also used (with `initial`) by Settings › Profile. */
export function ProfileForm({ initial, onDone, submitLabel }: { initial?: { name: string; colorIndex: number }; onDone?: () => void; submitLabel: string }) {
  const api = useApi();
  const { refreshProfile } = useAuth();
  const [name, setName] = useState(initial?.name ?? '');
  const [colorIndex, setColorIndex] = useState(() => initial?.colorIndex ?? Math.floor(Math.random() * 8));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!isDisplayName(name)) return setError(copy.errors.name);
    setBusy(true); setError(null);
    try { await api.updateProfile(name, colorIndex); await refreshProfile(); onDone?.(); }
    catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  }

  return (
    <Screen edges={initial ? ['bottom'] : ['top', 'bottom']} footer={<Button label={submitLabel} onPress={save} loading={busy} />}>
      {!initial ? <Text variant="title1">{copy.profile.title}</Text> : null}
      <View style={{ alignItems: 'center' }}>
        <Avatar name={name || '?'} colorIndex={colorIndex} size={96} />
      </View>
      <TextField
        label={copy.profile.name} helper={copy.profile.nameHelper} value={name} onChangeText={setName}
        maxLength={40} autoComplete="given-name" textContentType="givenName" autoFocus={!initial} error={error} onSubmitEditing={save}
      />
      <View style={{ gap: space[2] }}>
        <Text variant="footnote" color="textSecondary">{copy.profile.color}</Text>
        <ColorPicker value={colorIndex} onChange={setColorIndex} label={copy.profile.color} />
        <Text variant="footnote" color="textTertiary">{copy.profile.colorHelper}</Text>
      </View>
    </Screen>
  );
}

export default function ProfileSetup() {
  return <ProfileForm submitLabel={copy.profile.save} />;
}
