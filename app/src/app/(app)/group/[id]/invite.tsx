import { useState } from 'react';
import { Platform, Share, StyleSheet, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListRow, RowGroup, Section } from '@/components/Section';
import { InlineError, useToast } from '@/components/Feedback';
import { useApi } from '@/lib/auth';
import { useQuery } from '@/data/query';
import { errorMessage } from '@/lib/errors';
import { shortDate } from '@/lib/format';
import type { Invite } from '@/data/types';
import { copy } from '@/copy/en';
import { radius, space, useTheme } from '@/theme';

const t = copy.invite;

export default function InviteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const api = useApi();
  const toast = useToast();
  const { color } = useTheme();
  const group = useQuery(() => api.getGroup(id), [api, id]);
  const invites = useQuery(() => api.listInvites(id), [api, id]);
  const [current, setCurrent] = useState<Invite | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shown = current ?? invites.data?.[0] ?? null;
  const name = group.data?.group.name ?? '';

  const create = async () => {
    setBusy(true); setError(null);
    try { setCurrent(await api.createInvite(id)); invites.reload(); } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  };
  const share = async (code: string) => {
    try { await Share.share({ message: copy.group.shareMessage(name, code) }); } catch { await copyCode(code); }
  };
  const copyCode = async (code: string) => {
    await Clipboard.setStringAsync(code);
    toast({ message: t.copied, icon: 'check' });
  };

  return (
    <Screen edges={['bottom']} footer={shown ? (
      <>
        <Button label={t.share} icon="share" onPress={() => share(shown.code)} />
        <Button label={t.copy} icon="copy" variant="quiet" onPress={() => copyCode(shown.code)} />
      </>
    ) : <Button label={t.create} icon="plus" onPress={create} loading={busy} />}>
      <Stack.Screen options={{ title: '' }} />
      <View style={{ gap: space[2] }}>
        <Text variant="title1">{t.title}</Text>
        <Text color="textSecondary">{t.lead}</Text>
      </View>
      <InlineError message={error} />
      {shown ? (
        <Card tone="accent" style={{ alignItems: 'center', gap: space[3], paddingVertical: space[6] }}>
          <Text variant="eyebrow" color="textSecondary">{copy.group.inviteCode}</Text>
          <View style={styles.code} accessible accessibilityLabel={`${copy.group.inviteCode}: ${shown.code.split('').join(' ')}`} accessibilityLiveRegion="polite">
            {shown.code.split('').map((ch, i) => (
              <View key={i} style={[styles.cell, { backgroundColor: color.surface, borderColor: color.divider }, i === 3 && { marginRight: space[2] }]}>
                <Text variant="title2" selectable style={{ fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }) }}>{ch}</Text>
              </View>
            ))}
          </View>
          <Text variant="footnote" color="textSecondary">{`${t.expires(shortDate(shown.expires_at))} · ${t.uses(shown.use_count, shown.max_uses)}`}</Text>
        </Card>
      ) : null}
      {(invites.data ?? []).length > 0 ? (
        <Section eyebrow={t.active}>
          <RowGroup>
            {invites.data!.map((i) => (
              <ListRow key={i.code} icon="key" title={i.code} subtitle={`${t.expires(shortDate(i.expires_at))} · ${t.uses(i.use_count, i.max_uses)}`}
                trailing={<Button label={t.revoke} size="sm" variant="danger" onPress={async () => {
                  try { await api.revokeInvite(i.code); if (current?.code === i.code) setCurrent(null); invites.reload(); toast({ message: t.revoked, icon: 'check' }); } catch (e) { setError(errorMessage(e)); }
                }} />} chevron={false} />
            ))}
          </RowGroup>
          {shown ? <Button label={t.create} icon="plus" variant="secondary" size="sm" onPress={create} loading={busy} /> : null}
        </Section>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  code: { flexDirection: 'row', gap: 4, flexWrap: 'wrap', justifyContent: 'center' },
  cell: { width: 34, height: 46, borderRadius: radius.sm, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
