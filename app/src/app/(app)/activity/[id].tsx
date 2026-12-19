import { useState } from 'react';
import { closeModal } from '@/lib/nav';
import { Image, StyleSheet, TextInput, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Avatar } from '@/components/Avatar';
import { Button, IconButton } from '@/components/Button';
import { ActivityIcon } from '@/components/Icon';
import { Section } from '@/components/Section';
import { ActionSheet, type SheetAction } from '@/components/Sheet';
import { BodyMap } from '@/components/BodyMap';
import { ErrorState, InlineError, Loading, confirm } from '@/components/Feedback';
import { EmptyState } from '@/components/EmptyState';
import { ReactionBar, Tag, WhoReacted, activityLine } from '@/components/FeedCard';
import { useApi } from '@/lib/auth';
import { useQuery, invalidate } from '@/data/query';
import { errorMessage } from '@/lib/errors';
import { dateTime, relativeTime } from '@/lib/format';
import type { ReactionKind } from '@/data/types';
import { copy } from '@/copy/en';
import { memberColor, minTouchTarget, radius, space, typeStyle, useTheme } from '@/theme';

const t = copy.activity;

export default function ActivityDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const api = useApi();
  const { color, memberColors } = useTheme();
  const q = useQuery(() => api.getActivity(id), [api, id]);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [commentMenu, setCommentMenu] = useState<string | null>(null);

  if (q.loading) return <Screen edges={['bottom']}><Loading /></Screen>;
  if (q.error) return <Screen edges={['bottom']}><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  if (!q.data) return <Screen edges={['bottom']}><EmptyState title={t.gone} body="" art="think" /></Screen>;
  const { item, comments } = q.data;
  const mine = item.user_id === api.userId;

  const react = async (kind: ReactionKind) => {
    try { await api.toggleReaction(item.id, kind); q.reload(); } catch (e) { setError(errorMessage(e)); }
  };
  const send = async () => {
    if (!body.trim()) return;
    setSending(true); setError(null);
    try { await api.addComment(item.id, body); setBody(''); q.reload(); } catch (e) { setError(errorMessage(e)); } finally { setSending(false); }
  };
  const remove = async () => {
    if (!(await confirm(t.deleteConfirm, t.delete))) return;
    try { await api.deleteActivity(item.id); invalidate(); closeModal(); } catch (e) { setError(errorMessage(e)); }
  };
  const menuActions: SheetAction[] = mine
    ? [{ label: t.delete, icon: 'trash-2', destructive: true, onPress: remove }]
    : [{ label: t.report, icon: 'flag', destructive: true, onPress: () => router.push({ pathname: '/report', params: { type: 'activity', target: item.id, group: item.counted[0]?.group_id ?? '' } }) }];
  const c = comments.find((x) => x.id === commentMenu);
  const commentActions: SheetAction[] = !c ? [] : [
    ...(c.user_id === api.userId || mine ? [{ label: t.deleteComment, icon: 'trash-2' as const, destructive: true, onPress: async () => {
      try { await api.deleteComment(c.id); q.reload(); } catch (e) { setError(errorMessage(e)); }
    } }] : []),
    ...(c.user_id !== api.userId ? [{ label: t.report, icon: 'flag' as const, destructive: true, onPress: () => router.push({ pathname: '/report', params: { type: 'comment', target: c.id, group: item.counted[0]?.group_id ?? '' } }) }] : []),
  ];

  return (
    <Screen edges={['bottom']} gap={space[5]} footer={
      <View style={styles.composer}>
        <TextInput
          value={body} onChangeText={setBody} placeholder={t.commentPlaceholder} placeholderTextColor={color.textTertiary} maxLength={500}
          accessibilityLabel={t.commentPlaceholder} onSubmitEditing={send} returnKeyType="send"
          style={[typeStyle('body'), styles.input, { color: color.text, backgroundColor: color.surface, borderColor: color.borderStrong }]}
        />
        <Button label={t.send} size="sm" onPress={send} loading={sending} disabled={!body.trim()} />
      </View>
    }>
      <Stack.Screen options={{ title: t.title, headerRight: () => <IconButton icon="more-horizontal" label={copy.common.more} onPress={() => setMenu(true)} /> }} />
      <View style={styles.head}>
        <Avatar name={item.author.name} colorIndex={item.author.colorIndex} avatar={item.author.avatar} size={48} />
        <View style={{ flex: 1 }}>
          <Text variant="headline">{item.author.name}</Text>
          <Text variant="footnote" color="textSecondary">{dateTime(item.started_at)}</Text>
        </View>
      </View>
      {item.photo ? <Image source={item.photo} style={styles.photo} resizeMode="cover" accessibilityLabel={`Photo from ${item.author.name}`} /> : null}
      <View style={[styles.summary, { backgroundColor: color.surface, borderColor: color.divider }]}>
        <View style={[styles.glyph, { backgroundColor: memberColor(memberColors, item.author.colorIndex) }]}><ActivityIcon type={item.activity_type} size={30} color={color.surface} /></View>
        <View style={{ flex: 1 }}>
          <Text variant="title2">{copy.checkIn.types[item.activity_type]}</Text>
          <Text color="textSecondary">{activityLine(item).split(' · ').slice(1).join(' · ')}</Text>
        </View>
      </View>
      {item.note ? <Text variant="body">{item.note}</Text> : null}
      {item.muscles.length > 0 ? (
        <Section eyebrow={copy.game.body.pick}>
          <View style={[styles.summary, { backgroundColor: color.surface, borderColor: color.divider, justifyContent: 'center' }]}>
            <BodyMap selected={item.muscles} activity={item.activity_type} size={130} />
          </View>
        </Section>
      ) : null}
      <View style={{ gap: space[2] }}>
        {item.comeback ? <Tag icon="sunrise" label={copy.feed.comeback} tone="celebrate" /> : null}
        {item.visibility === 'private' ? <Tag icon="lock" label={copy.feed.private} /> : null}
        {item.counted.map((g) => <Tag key={g.group_id} icon="check-circle" tone="success" label={t.countedIn(g.group_name, g.week)} />)}
      </View>
      {mine ? <Button label={copy.share.open} icon="share-2" variant="secondary" onPress={() => router.push({ pathname: '/share/[id]', params: { id: item.id } })} /> : null}
      <InlineError message={error} />
      <ReactionBar reactions={item.reactions} onReact={react} disabled={mine} />
      <WhoReacted reactions={item.reactions} />

      <Section eyebrow={`${t.comments} · ${comments.length}`}>
        {comments.length === 0 ? <Text color="textSecondary">{t.noComments}</Text> : comments.map((cm) => (
          <View key={cm.id} style={styles.comment}>
            <Avatar name={cm.author.name} colorIndex={cm.author.colorIndex} avatar={cm.author.avatar} size={32} />
            <View style={[styles.bubble, { backgroundColor: color.surface, borderColor: color.divider }]}>
              <Text variant="footnote" style={{ fontWeight: '700' }}>{`${cm.author.name} · `}<Text variant="footnote" color="textTertiary">{relativeTime(cm.created_at)}</Text></Text>
              <Text variant="callout">{cm.body}</Text>
            </View>
            <IconButton icon="more-vertical" label={copy.common.more} onPress={() => setCommentMenu(cm.id)} size={36} />
          </View>
        ))}
      </Section>
      <ActionSheet visible={menu} onClose={() => setMenu(false)} title={t.title} actions={menuActions} />
      <ActionSheet visible={!!commentMenu} onClose={() => setCommentMenu(null)} title={t.comments} actions={commentActions} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  photo: { width: '100%', aspectRatio: 4 / 5, borderRadius: radius.xl },
  summary: { flexDirection: 'row', alignItems: 'center', gap: space[4], padding: space[4], borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth },
  glyph: { width: 56, height: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  comment: { flexDirection: 'row', alignItems: 'flex-start', gap: space[2] },
  bubble: { flex: 1, padding: space[3], borderRadius: radius.lg, borderTopLeftRadius: 4, borderWidth: StyleSheet.hairlineWidth, gap: 2 },
  composer: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  input: { flex: 1, minHeight: minTouchTarget, borderWidth: 1.5, borderRadius: radius.full, paddingHorizontal: space[4] },
});
