import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { TextField } from '@/components/TextField';
import { InlineError } from '@/components/Feedback';
import { useApi } from '@/lib/auth';
import { leaveModalsTo } from '@/lib/nav';
import { invalidate } from '@/data/query';
import { errorMessage } from '@/lib/errors';
import { isInviteCode, normaliseInviteCode } from '@/lib/validation';
import { copy } from '@/copy/en';
import { space } from '@/theme';

const t = copy.join;

export default function Join() {
  const params = useLocalSearchParams<{ code?: string }>();
  const api = useApi();
  const [code, setCode] = useState(normaliseInviteCode(params.code ?? ''));
  const [preview, setPreview] = useState<{ group_name: string; member_count: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const check = async (c = code) => {
    if (!isInviteCode(c)) return setError(copy.errors.invite_invalid);
    setBusy(true); setError(null);
    try {
      const p = await api.previewInvite(c);
      if (!p) setError(copy.errors.invite_invalid); else setPreview(p);
    } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  };

  // Deep link (talkoot://join?code=…): look the code up straight away.
  useEffect(() => {
    const c = normaliseInviteCode(params.code ?? '');
    if (!isInviteCode(c)) return;
    let alive = true;
    api.previewInvite(c).then((p) => { if (alive) { if (p) setPreview(p); else setError(copy.errors.invite_invalid); } }).catch((e) => { if (alive) setError(errorMessage(e)); });
    return () => { alive = false; };
  }, [api, params.code]);

  const join = async () => {
    setBusy(true); setError(null);
    try {
      const id = await api.joinGroup(code);
      invalidate();
      leaveModalsTo({ pathname: '/group/[id]', params: { id } });
    } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  };

  return (
    <Screen edges={['bottom']} footer={preview
      ? <Button label={t.join} icon="log-in" onPress={join} loading={busy} />
      : <Button label={t.check} onPress={() => check()} loading={busy} disabled={code.length < 8} />}>
      <View style={{ gap: space[2] }}>
        <Text variant="title1">{t.title}</Text>
        <Text color="textSecondary">{t.lead}</Text>
      </View>
      <TextField
        label={t.code} helper={api.mode === 'demo' ? `${t.codeHelper} ${t.demoHint}` : t.codeHelper} value={code} autoCapitalize="characters" autoCorrect={false} maxLength={8}
        onChangeText={(v) => { setCode(normaliseInviteCode(v)); setPreview(null); setError(null); }} onSubmitEditing={() => check()}
        style={{ letterSpacing: 4, fontWeight: '700' }}
      />
      <InlineError message={error} />
      {preview ? (
        <Card tone="accent">
          <View style={{ flexDirection: 'row', gap: space[3], alignItems: 'center' }}>
            <Icon name="users" size="lg" color="accent" />
            <Text style={{ flex: 1 }} accessibilityLiveRegion="polite">{t.preview(preview.group_name, preview.member_count)}</Text>
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}
