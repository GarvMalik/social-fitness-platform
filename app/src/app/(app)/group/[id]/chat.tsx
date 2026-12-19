import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState, InlineError, Loading } from '@/components/Feedback';
import { ActionSheet, type SheetAction } from '@/components/Sheet';
import { useApi } from '@/lib/auth';
import { useQuery } from '@/data/query';
import { errorMessage } from '@/lib/errors';
import { relativeTime } from '@/lib/format';
import type { Message } from '@/data/types';
import { copy } from '@/copy/en';
import { layout, radius, space, typeStyle, useTheme } from '@/theme';

const t = copy.chat;
const REFRESH_MS = 15_000;

/** Group chat: plan sessions, share tips. Plain and calm: no read receipts, no typing indicators, no badges. */
export default function GroupChat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const api = useApi();
  const { color } = useTheme();
  const group = useQuery(() => api.getGroup(id), [api, id]);
  const q = useQuery(() => api.messages(id), [api, id]);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [menu, setMenu] = useState<Message | null>(null);
  const scroller = useRef<ScrollViewInstance>(null);
  const { reload } = q;

  useEffect(() => {
    const timer = setInterval(() => { reload(); }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [reload]);

  const send = async () => {
    const text = body.trim();
    if (!text) return;
    setSending(true); setError(null);
    try { await api.postMessage(id, text); setBody(''); await reload(); } catch (e) { setError(errorMessage(e)); } finally { setSending(false); }
  };

  const header = <Stack.Screen options={{ title: group.data ? `${t.title} · ${group.data.group.name}` : t.title }} />;
  if (q.loading) return <Screen edges={['bottom']}>{header}<Loading /></Screen>;
  if (q.error || !q.data) return <Screen edges={['bottom']}>{header}<ErrorState error={q.error} onRetry={reload} /></Screen>;

  const admin = group.data ? group.data.myRole !== 'member' : false;
  const actions: SheetAction[] = !menu ? [] : [
    ...(menu.user_id === api.userId || admin ? [{ label: t.delete, icon: 'trash-2' as const, destructive: true, onPress: async () => {
      try { await api.deleteMessage(menu.id); await reload(); } catch (e) { setError(errorMessage(e)); }
    } }] : []),
    ...(menu.user_id !== api.userId ? [{ label: t.report, icon: 'flag' as const, destructive: true, onPress: () => router.push({ pathname: '/report', params: { type: 'message', target: menu.id, group: id } }) }] : []),
  ];

  const list = q.data;
  return (
    <Screen edges={['bottom']} scroll={false} footer={
      <View style={styles.composer}>
        <TextInput
          value={body} onChangeText={setBody} placeholder={t.placeholder} placeholderTextColor={color.textTertiary} maxLength={1000} multiline
          accessibilityLabel={t.placeholder}
          style={[typeStyle('body'), styles.input, { color: color.text, backgroundColor: color.surface, borderColor: color.borderStrong }]}
        />
        <Button label={t.send} size="sm" onPress={send} loading={sending} disabled={!body.trim()} />
      </View>
    }>
      {header}
      <ScrollView
        ref={scroller} style={{ flex: 1 }} contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: false })}
      >
        <Text variant="footnote" color="textTertiary" align="center">{t.rules}</Text>
        <InlineError message={error} />
        {list.length === 0 ? <EmptyState title={t.empty} body={t.emptyBody} art="wave" /> : list.map((m, i) => {
          const mine = m.user_id === api.userId;
          const prev = list[i - 1];
          const grouped = !!prev && prev.user_id === m.user_id && Date.parse(m.created_at) - Date.parse(prev.created_at) < 10 * 60_000;
          return (
            <View key={m.id} style={[styles.msgRow, mine && { justifyContent: 'flex-end' }, grouped && { marginTop: -space[2] }]}>
              {!mine ? <View style={{ width: 32 }}>{grouped ? null : <Avatar name={m.author.name} colorIndex={m.author.colorIndex} avatar={m.author.avatar} size={32} />}</View> : null}
              <Pressable
                accessibilityRole="button" accessibilityLabel={`${mine ? 'You' : m.author.name}, ${relativeTime(m.created_at)}: ${m.body}`} accessibilityHint={t.actions}
                onPress={() => setMenu(m)} onLongPress={() => setMenu(m)} delayLongPress={350}
                style={[styles.bubble, mine
                  ? { backgroundColor: color.accent, borderBottomRightRadius: 4 }
                  : { backgroundColor: color.surface, borderColor: color.divider, borderWidth: StyleSheet.hairlineWidth, borderBottomLeftRadius: 4 }]}
              >
                {!mine && !grouped ? <Text variant="footnote" style={{ fontWeight: '700' }}>{m.author.name}</Text> : null}
                <Text variant="callout" color={mine ? 'onAccent' : 'text'}>{m.body}</Text>
                <Text variant="caption" color={mine ? 'onAccent' : 'textTertiary'} style={mine ? { opacity: 0.8 } : null}>{relativeTime(m.created_at)}</Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
      <ActionSheet visible={!!menu} onClose={() => setMenu(null)} title={t.actions} actions={actions} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space[3], paddingVertical: space[4], width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space[2] },
  bubble: { maxWidth: '78%', paddingHorizontal: space[3], paddingVertical: space[2], borderRadius: radius.lg, gap: 2 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: space[2] },
  input: { flex: 1, minHeight: 44, maxHeight: 120, borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: space[3], paddingVertical: space[2] },
});
