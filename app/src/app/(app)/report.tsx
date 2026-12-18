import { useState } from 'react';
import { closeModal } from '@/lib/nav';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Controls';
import { TextField } from '@/components/TextField';
import { InlineError, useToast } from '@/components/Feedback';
import { useApi } from '@/lib/auth';
import { errorMessage } from '@/lib/errors';
import type { ReportReason } from '@/data/types';
import type { ReportTarget } from '@/data/api';
import { copy } from '@/copy/en';
import { space } from '@/theme';

const t = copy.report;

/** Report content or a member (DSA notice-and-action). Goes to the team, never to the person reported. */
export default function Report() {
  const { type, target, group } = useLocalSearchParams<{ type: ReportTarget; target: string; group?: string }>();
  const api = useApi();
  const toast = useToast();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    if (!reason) return;
    setBusy(true); setError(null);
    try { await api.report(type, target, reason, details.trim(), group || undefined); toast({ message: t.sent, icon: 'check' }); closeModal(); }
    catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  };

  return (
    <Screen edges={['bottom']} footer={<Button label={t.send} icon="flag" onPress={send} loading={busy} disabled={!reason} />}>
      <View style={{ gap: space[2] }}>
        <Text variant="title1">{t.title}</Text>
        <Text color="textSecondary">{t.lead}</Text>
      </View>
      <InlineError message={error} />
      <View style={{ gap: space[2] }} accessibilityRole="radiogroup" accessibilityLabel={t.reason}>
        <Text variant="footnote" color="textSecondary">{t.reason}</Text>
        {(Object.keys(t.reasons) as ReportReason[]).map((r) => (
          <Chip key={r} label={t.reasons[r]} selected={reason === r} onPress={() => setReason(r)} />
        ))}
      </View>
      <TextField label={t.details} value={details} onChangeText={setDetails} maxLength={500} multiline style={{ minHeight: 96, textAlignVertical: 'top' }} />
    </Screen>
  );
}
