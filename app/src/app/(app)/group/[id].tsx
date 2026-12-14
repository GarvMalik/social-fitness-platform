import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Share, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Avatar } from '@/components/Avatar';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { errorMessage } from '@/lib/errors';
import { fetchGroup, useFocusedQuery } from '@/lib/groups';
import { copy } from '@/copy/en';
import { space, useTheme } from '@/theme';

const t = copy.group;

export default function GroupScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const { color } = useTheme();
  const load = useCallback(() => fetchGroup(id), [id]);
  const { data, error, loading } = useFocusedQuery(load);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [inviteCode, setInviteCode] = useState<string | null>(null);

  const me = data?.members.find((m) => m.user_id === session?.user.id);
  const isAdmin = me?.role === 'owner' || me?.role === 'admin';

  async function invite() {
    setBusy(true); setActionError(null);
    const { data: code, error: e } = await supabase.rpc('create_invite', { p_group: id });
    setBusy(false);
    if (e) return setActionError(errorMessage(e));
    setInviteCode(code as string);
    // The code is shown on screen too, so a missing or dismissed share sheet (e.g. most desktop browsers) is fine.
    try { await Share.share({ message: t.shareMessage(data!.group!.name, code as string) }); } catch { /* code stays visible */ }
  }

  async function leave() {
    const run = async () => {
      const { error: e } = await supabase.rpc('leave_group', { p_group: id });
      if (e) return setActionError(errorMessage(e));
      router.replace('/');
    };
    if (Platform.OS === 'web') return run();
    Alert.alert(t.leave, t.leaveConfirm, [{ text: t.cancel, style: 'cancel' }, { text: t.leave, style: 'destructive', onPress: run }]);
  }

  if (loading && !data) return <View style={[styles.center, { backgroundColor: color.bg }]}><ActivityIndicator color={color.accent} /></View>;
  if (error || !data?.group) return <Screen><Text color="error" accessibilityRole="alert">{errorMessage(error)}</Text></Screen>;

  return (
    <Screen footer={<>
      {isAdmin ? <Button label={t.invite} onPress={invite} loading={busy} accessibilityHint={t.inviteHelper} /> : null}
      <Button label={t.leave} variant="quiet" onPress={leave} />
    </>}>
      <Text variant="title1">{data.group.name}</Text>
      {isAdmin ? <Text variant="footnote" color="textTertiary">{t.inviteHelper}</Text> : null}
      {inviteCode ? (
        <Card>
          <Text variant="footnote" color="textSecondary">{t.inviteCode}</Text>
          <Text variant="title1" selectable accessibilityLiveRegion="polite">{inviteCode}</Text>
        </Card>
      ) : null}
      {actionError ? <Text color="error" accessibilityRole="alert">{actionError}</Text> : null}
      <View style={{ gap: space[3] }}>
        <Text variant="headline">{t.members} · {data.members.length}</Text>
        <Card>
          {data.members.map((m) => (
            <View key={m.user_id} style={styles.member}>
              <Avatar name={m.display_name} colorIndex={m.color_index} size={36} />
              <Text style={{ flex: 1 }}>{m.display_name}</Text>
              {m.role !== 'member' ? <Text variant="footnote" color="textSecondary">{m.role === 'owner' ? t.owner : t.admin}</Text> : null}
            </View>
          ))}
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  member: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[2] },
});
