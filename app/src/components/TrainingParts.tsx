import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useApi } from '@/lib/auth';
import { useQuery } from '@/data/query';
import { togetherMoments, weekRange } from '@/data/groupTraining';
import type { Member } from '@/data/types';
import { copy } from '@/copy/en';
import { radius, space, useTheme } from '@/theme';
import { Avatar } from './Avatar';
import { Icon } from './Icon';
import { Text } from './Text';

const t = copy.training;

/** A group's training for this week (offset 0) or last week (-1). Null data means the server doesn't have it yet. */
export function useGroupTraining(groupId: string, offset = 0) {
  const api = useApi();
  const range = useMemo(() => weekRange(new Date(), offset), [offset]);
  return useQuery(() => api.groupTraining(groupId, range.from, range.to), [api, groupId, range.from.getTime()]);
}

export const nameOf = (members: readonly Member[], id: string, me: string) =>
  id === me ? t.you : members.find((m) => m.user_id === id)?.display_name ?? 'Former member';

/** For an avatar: your real name (for the initial), everyone else's display name. */
export const avatarOf = (members: readonly Member[], id: string) => {
  const m = members.find((x) => x.user_id === id);
  return { name: m?.display_name ?? '?', colorIndex: m?.color_index ?? 0, avatar: m?.avatar };
};

/** "You, Aino and Mikko". */
export const peopleText = (members: readonly Member[], ids: readonly string[], me: string) => t.people(ids.map((id) => nameOf(members, id, me)));

/** Overlapping avatars for people who trained at the same time. */
export function MomentAvatars({ people, size = 32 }: { people: { name: string; colorIndex: number; avatar?: unknown }[]; size?: number }) {
  const { color } = useTheme();
  const shown = people.slice(0, 3);
  return (
    <View style={{ flexDirection: 'row', width: size + (shown.length - 1) * size * 0.6 }} aria-hidden>
      {shown.map((p, i) => (
        <View key={i} style={i > 0 ? { marginLeft: -size * 0.4, borderRadius: size, borderWidth: 2, borderColor: color.surface } : undefined}>
          <Avatar name={p.name} colorIndex={p.colorIndex} avatar={p.avatar} size={size} />
        </View>
      ))}
    </View>
  );
}

/** Group home entry: one line about the week, opens the full summary. Hidden until the server supports it. */
export function TrainingTogetherCard({ groupId, members }: { groupId: string; members: readonly Member[] }) {
  const api = useApi();
  const { color } = useTheme();
  const q = useGroupTraining(groupId);
  const s = q.data;
  if (!s) return null;
  const moment = togetherMoments(s.together, api.userId)[0];
  const line = s.sessions === 0 ? t.entryNone : t.entryLine(s.sessions, s.people);
  const sub = moment ? t.entryTogether(peopleText(members, moment.people, api.userId)) : null;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={[t.title, line, sub].filter(Boolean).join('. ')}
      onPress={() => router.push({ pathname: '/group/[id]/training', params: { id: groupId } })}
      style={({ pressed }) => [styles.card, { backgroundColor: color.surface, borderColor: color.divider }, pressed && { opacity: 0.8 }]}>
      <View style={[styles.icon, { backgroundColor: color.accentSubtle }]}><Icon name="activity" size="md" color="accent" /></View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="headline">{t.title}</Text>
        <Text variant="footnote" color="textSecondary">{line}</Text>
        {sub ? <Text variant="footnote" color="accent" style={{ fontWeight: '600' }}>{sub}</Text> : null}
      </View>
      {moment ? <MomentAvatars people={moment.people.map((p) => avatarOf(members, p))} size={28} /> : null}
      <Icon name="chevron-right" size="sm" color="textTertiary" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[4], borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, minHeight: 64 },
  icon: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
