import { useState } from 'react';
import { Platform, Share, View } from 'react-native';
import { Stack } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { RowGroup, Section, SwitchRow } from '@/components/Section';
import { usePrefs } from '@/lib/prefs';
import { InlineError, confirm, useToast } from '@/components/Feedback';
import { useApi } from '@/lib/auth';
import { useQuery } from '@/data/query';
import { errorMessage } from '@/lib/errors';
import { copy } from '@/copy/en';
import { space } from '@/theme';

const t = copy.privacy;

export default function Privacy() {
  const api = useApi();
  const toast = useToast();
  const requested = useQuery(() => api.deletionRequested(), [api]);
  const [busy, setBusy] = useState<'export' | 'delete' | null>(null);
  const [prefs, setPrefs] = usePrefs();
  const [error, setError] = useState<string | null>(null);

  const exportData = async () => {
    setBusy('export'); setError(null);
    try {
      const json = JSON.stringify(await api.exportData(), null, 2);
      if (Platform.OS === 'web') {
        const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
        const a = document.createElement('a');
        a.href = url; a.download = 'talkoot-data.json'; a.click();
        URL.revokeObjectURL(url);
      } else {
        await Share.share({ message: json, title: 'talkoot-data.json' });
      }
      toast({ message: t.exported, icon: 'check' });
    } catch (e) { setError(errorMessage(e)); } finally { setBusy(null); }
  };

  const del = async () => {
    if (!(await confirm(t.deleteConfirm, t.delete))) return;
    setBusy('delete'); setError(null);
    try { await api.requestDeletion(); requested.reload(); } catch (e) { setError(errorMessage(e)); } finally { setBusy(null); }
  };

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: t.title }} />
      <Text>{t.lead}</Text>
      <View style={{ gap: space[3] }}>
        {t.points.map((p) => (
          <View key={p} style={{ flexDirection: 'row', gap: space[3], alignItems: 'center' }}>
            <Icon name="check" size="md" color="success" />
            <Text variant="callout" style={{ flex: 1 }}>{p}</Text>
          </View>
        ))}
      </View>
      <InlineError message={error} />
      <RowGroup>
        <SwitchRow title={copy.workout.live.setting} subtitle={copy.workout.live.settingHelp} value={prefs.liveShare === true} onValueChange={(v) => setPrefs({ liveShare: v })} />
      </RowGroup>
      <Section eyebrow={t.export}>
        <Text variant="footnote" color="textSecondary">{t.exportBody}</Text>
        <Button label={t.export} icon="download" variant="secondary" onPress={exportData} loading={busy === 'export'} />
      </Section>
      <Section eyebrow={t.delete}>
        {requested.data ? (
          <Card tone="muted"><Text variant="callout" accessibilityLiveRegion="polite">{t.deleteRequested}</Text></Card>
        ) : (
          <>
            <Text variant="footnote" color="textSecondary">{t.deleteBody}</Text>
            <Button label={t.delete} icon="trash-2" variant="danger" onPress={del} loading={busy === 'delete'} />
          </>
        )}
      </Section>
    </Screen>
  );
}
