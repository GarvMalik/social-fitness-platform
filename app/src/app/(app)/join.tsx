import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { supabase } from '@/lib/supabase';
import { errorMessage } from '@/lib/errors';
import { isInviteCode, normaliseInviteCode } from '@/lib/validation';
import { copy } from '@/copy/en';

const t = copy.join;
type Preview = { group_name: string; member_count: number };

/** Join by code. Also opened by the deep link talkoot://join?code=XXXXXXXX. */
export default function Join() {
  const params = useLocalSearchParams<{ code?: string }>();
  const [code, setCode] = useState(normaliseInviteCode(params.code ?? ''));
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function check(c = code) {
    if (!isInviteCode(c)) return setError(copy.errors.invite_invalid);
    setBusy(true); setError(null);
    const { data, error: e } = await supabase.rpc('preview_invite', { p_code: c });
    setBusy(false);
    if (e) return setError(errorMessage(e));
    const row = (data as Preview[] | null)?.[0];
    if (!row) return setError(copy.errors.invite_invalid);
    setPreview(row);
  }

  async function join() {
    setBusy(true); setError(null);
    const { data, error: e } = await supabase.rpc('join_group', { p_code: code });
    setBusy(false);
    if (e) return setError(errorMessage(e));
    router.replace(`/group/${data as string}`);
  }


  return (
    <Screen footer={preview
      ? <Button label={t.join} onPress={join} loading={busy} />
      : <Button label={t.check} onPress={() => check()} loading={busy} disabled={code.length !== 8} />}>
      <Text variant="title1">{t.title}</Text>
      <TextField
        label={t.code} helper={t.codeHelper} value={code} autoCapitalize="characters" autoCorrect={false} autoFocus={!params.code}
        onChangeText={(v) => { setCode(normaliseInviteCode(v)); setPreview(null); setError(null); }}
        error={error} onSubmitEditing={() => check()} style={{ letterSpacing: 3 }}
      />
      {preview ? <Card><Text>{t.preview(preview.group_name, preview.member_count)}</Text></Card> : null}
    </Screen>
  );
}
