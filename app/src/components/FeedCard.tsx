import { useRef, useState } from 'react';
import { Animated, Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import { memberColor, minTouchTarget, photo, radius, space, useTheme } from '@/theme';
import { copy } from '@/copy/en';
import { formatKm } from '@/data/effort';
import { relativeTime } from '@/lib/format';
import { tap } from '@/lib/haptics';
import { useReducedMotion } from '@/lib/motion';
import type { FeedItem, ReactionKind, ReactionSummary } from '@/data/types';
import { Avatar, AvatarStack } from './Avatar';
import { ActivityIcon, Icon } from './Icon';
import { Text } from './Text';

const KINDS: ReactionKind[] = ['clap', 'strong', 'heart', 'smile'];

/** One-line description: "Run · 35 min · 2 h ago". */
export function activityLine(item: Pick<FeedItem, 'activity_type' | 'duration_min' | 'started_at' | 'distance_m'>) {
  return [copy.checkIn.types[item.activity_type], item.distance_m ? `${formatKm(item.distance_m)} ${copy.track.km}` : null,
    item.duration_min ? copy.feed.minutes(item.duration_min) : null, relativeTime(item.started_at)].filter(Boolean).join(' · ');
}

/**
 * A check-in in the feed. Photo check-ins are big, edge-to-edge cards (after Instagram) and a double-tap on the
 * photo claps (after Instagram's double-tap like). Check-ins without a photo are a compact tile.
 */
export function FeedCard({ item, onOpen, onReact, myId }: { item: FeedItem; onOpen: () => void; onReact: (kind: ReactionKind) => void; myId: string }) {
  const { color, memberColors } = useTheme();
  const tint = memberColor(memberColors, item.author.colorIndex);
  const lastTap = useRef(0);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [burst] = useState(() => new Animated.Value(0));
  const reduced = useReducedMotion();
  const isMine = item.user_id === myId;

  const pop = () => {
    burst.setValue(0);
    Animated.sequence([
      Animated.timing(burst, { toValue: 1, duration: reduced ? 120 : 200, useNativeDriver: Platform.OS !== 'web' }),
      Animated.delay(380),
      Animated.timing(burst, { toValue: 0, duration: 220, useNativeDriver: Platform.OS !== 'web' }),
    ]).start();
  };

  const onPhotoPress = () => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      if (openTimer.current) clearTimeout(openTimer.current);
      lastTap.current = 0;
      const clapped = item.reactions.find((r) => r.kind === 'clap')?.mine;
      if (!clapped && !isMine) onReact('clap');
      pop();
      return;
    }
    lastTap.current = now;
    openTimer.current = setTimeout(onOpen, 300);
  };

  const areas = item.muscles.map((m) => copy.game.muscle[m]).join(' · ');
  const label = `${item.author.name}, ${activityLine(item)}${areas ? `. ${areas}` : ''}${item.note ? `. ${item.note}` : ''}${item.counted.length ? `. ${copy.feed.counted}` : ''}`;

  return (
    <View style={[styles.card, { backgroundColor: color.surface, borderColor: color.divider }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint="Opens the check-in" onPress={() => { tap(); onOpen(); }} style={styles.header}>
        <Avatar name={item.author.name} colorIndex={item.author.colorIndex} avatar={item.author.avatar} size={40} />
        <View style={{ flex: 1, gap: 1 }}>
          <Text variant="headline" numberOfLines={1}>{isMine ? `${item.author.name} (${copy.group.you})` : item.author.name}</Text>
          {/* Without a photo the tile below names the activity and time, so the header gives only when (audit DA-012). */}
          <Text variant="footnote" color="textSecondary" numberOfLines={1}>{item.photo ? activityLine(item) : relativeTime(item.started_at)}</Text>
        </View>
        {item.visibility === 'private' ? (
          <Tag icon="lock" label={copy.feed.private} />
        ) : item.counted.length ? (
          <Tag icon="check-circle" label={copy.feed.counted} tone="success" />
        ) : null}
      </Pressable>

      {item.photo ? (
        <Pressable onPress={onPhotoPress} accessibilityRole="imagebutton" accessibilityLabel={`Photo from ${item.author.name}`} accessibilityHint={isMine ? undefined : copy.feed.doubleTapHint}
          accessibilityActions={isMine ? undefined : [{ name: 'activate' }, { name: 'magicTap', label: copy.reactions.clap.label }]}
          onAccessibilityAction={(e) => { if (e.nativeEvent.actionName === 'magicTap') onReact('clap'); else onOpen(); }}
        >
          <View style={styles.photoWrap}>
            <Image source={item.photo} style={styles.photo} resizeMode="cover" accessibilityIgnoresInvertColors />
            <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.burst, { opacity: burst, transform: reduced ? [] : [{ scale: burst.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }]}>
              <Text style={{ fontSize: 88, lineHeight: 100 }}>{copy.reactions.clap.emoji}</Text>
            </Animated.View>
            <View style={[styles.typeChip, { backgroundColor: photo.scrim }]}>
              <ActivityIcon type={item.activity_type} size={16} color={photo.ink} />
              <Text variant="caption" style={{ color: photo.ink, fontWeight: '700' }}>{copy.checkIn.types[item.activity_type]}</Text>
            </View>
          </View>
        </Pressable>
      ) : (
        <Pressable onPress={() => { tap(); onOpen(); }} accessible={false} style={[styles.tile, { backgroundColor: color.surfaceMuted }]}>
          <View style={[styles.tileIcon, { backgroundColor: tint }]}>
            <ActivityIcon type={item.activity_type} size={28} color={color.surface} />
          </View>
          <View style={{ gap: 0, flex: 1 }}>
            <Text variant="title2">{copy.checkIn.types[item.activity_type]}</Text>
            {item.duration_min ? <Text variant="callout" color="textSecondary" style={{ fontVariant: ['tabular-nums'] }}>{[item.distance_m ? `${formatKm(item.distance_m)} ${copy.track.km}` : null, copy.feed.minutes(item.duration_min)].filter(Boolean).join(' · ')}</Text> : null}
            {areas ? <Text variant="footnote" color="textSecondary" numberOfLines={1}>{areas}</Text> : null}
          </View>
        </Pressable>
      )}

      {item.comeback || item.note ? (
        <View style={styles.body}>
          {item.comeback ? <Tag icon="sunrise" label={copy.feed.comeback} tone="celebrate" /> : null}
          {item.note ? <Text>{item.note}</Text> : null}
        </View>
      ) : null}

      <View style={[styles.actions, { borderTopColor: color.divider }]}>
        <View style={{ flex: 1 }}><ReactionBar reactions={item.reactions} onReact={onReact} disabled={isMine} /></View>
        <Pressable accessibilityRole="button" accessibilityLabel={copy.feed.comments(item.comment_count)} onPress={() => { tap(); onOpen(); }} hitSlop={6} style={styles.commentBtn}>
          <Icon name="message-circle" size="md" color="textSecondary" />
          {item.comment_count > 0 ? <Text variant="callout" color="textSecondary" style={{ fontVariant: ['tabular-nums'] }}>{item.comment_count}</Text> : null}
        </Pressable>
      </View>
    </View>
  );
}

/** Small fixed reaction set. You can't react to your own check-in; you still see who reacted. */
export function ReactionBar({ reactions, onReact, disabled, showAll = true }: { reactions: ReactionSummary[]; onReact: (k: ReactionKind) => void; disabled?: boolean; showAll?: boolean }) {
  const { color } = useTheme();
  const by = new Map(reactions.map((r) => [r.kind, r]));
  const kinds = disabled || !showAll ? KINDS.filter((k) => by.has(k)) : KINDS;
  return (
    <View style={styles.reactions}>
      {kinds.map((k) => {
        const r = by.get(k);
        const mine = !!r?.mine;
        const who = r?.people.map((p) => p.name).join(', ');
        return (
          <Pressable
            key={k} disabled={disabled} onPress={() => { tap(); onReact(k); }} hitSlop={4}
            accessibilityRole="togglebutton" accessibilityState={{ checked: mine, disabled }}
            accessibilityLabel={`${copy.reactions[k].label}${r ? `, ${r.count}${who ? `: ${who}` : ''}` : ''}`}
            style={({ pressed }) => [styles.pill, { borderColor: mine ? color.accent : color.divider, backgroundColor: mine ? color.accentSubtle : 'transparent' }, pressed && { transform: [{ scale: 0.92 }] }]}
          >
            <Text style={{ fontSize: 16, lineHeight: 20 }}>{copy.reactions[k].emoji}</Text>
            {r ? <Text variant="footnote" color={mine ? 'text' : 'textSecondary'} style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}>{r.count}</Text> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

export function WhoReacted({ reactions }: { reactions: ReactionSummary[] }) {
  const people = reactions.flatMap((r) => r.people);
  if (people.length === 0) return null;
  const unique = people.filter((p, i) => people.findIndex((q) => q.name === p.name) === i);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
      <AvatarStack people={unique} size={24} />
      <Text variant="footnote" color="textSecondary" style={{ flex: 1 }} numberOfLines={2}>{copy.activity.reactedBy(unique.map((p) => p.name))}</Text>
    </View>
  );
}

export function Tag({ icon, label, tone = 'muted' }: { icon?: React.ComponentProps<typeof Icon>['name']; label: string; tone?: 'muted' | 'success' | 'celebrate' | 'accent' }) {
  const { color } = useTheme();
  const bg = { muted: color.surfaceMuted, success: color.successSubtle, celebrate: color.celebrateSubtle, accent: color.accentSubtle }[tone];
  const fg = tone === 'success' ? 'success' : tone === 'accent' ? 'accent' : 'textSecondary';
  return (
    <View style={[styles.tag, { backgroundColor: bg }]}>
      {icon ? <Icon name={icon} size={14} color={tone === 'celebrate' ? 'text' : fg} /> : null}
      <Text variant="caption" color={tone === 'celebrate' ? 'text' : 'textSecondary'} style={{ fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

export function useOptimisticReactions() {
  // Optimistic toggle so reactions feel instant; the server result arrives on the next refresh.
  const [overrides, setOverrides] = useState<Record<string, ReactionSummary[]>>({});
  const apply = (item: FeedItem, kind: ReactionKind, me: { name: string; colorIndex: number; avatar?: unknown }) => {
    const current = overrides[item.id] ?? item.reactions;
    const existing = current.find((r) => r.kind === kind);
    let next: ReactionSummary[];
    if (existing?.mine) next = current.map((r) => (r.kind === kind ? { ...r, count: r.count - 1, mine: false, people: r.people.filter((p) => p.name !== me.name) } : r)).filter((r) => r.count > 0);
    else if (existing) next = current.map((r) => (r.kind === kind ? { ...r, count: r.count + 1, mine: true, people: [...r.people, me] } : r));
    else next = [...current, { kind, count: 1, mine: true, people: [me] }].sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind));
    setOverrides((o) => ({ ...o, [item.id]: next }));
  };
  const reset = () => setOverrides({});
  const view = (item: FeedItem): FeedItem => (overrides[item.id] ? { ...item, reactions: overrides[item.id]! } : item);
  return { apply, view, reset };
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  header: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], paddingBottom: space[3] },
  photoWrap: { width: '100%', aspectRatio: 4 / 5 },
  photo: { width: '100%', height: '100%' },
  burst: { alignItems: 'center', justifyContent: 'center' },
  typeChip: { position: 'absolute', left: space[3], bottom: space[3], flexDirection: 'row', alignItems: 'center', gap: space[1], paddingHorizontal: space[2], paddingVertical: 4, borderRadius: radius.full },
  tile: { flexDirection: 'row', alignItems: 'center', gap: space[4], marginHorizontal: space[3], padding: space[4], borderRadius: radius.lg },
  tileIcon: { width: 56, height: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: space[4], paddingTop: space[3], gap: space[2], alignItems: 'flex-start' },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space[3], paddingVertical: space[2], marginTop: space[3], borderTopWidth: StyleSheet.hairlineWidth },
  reactions: { flexDirection: 'row', gap: space[2], flexWrap: 'wrap' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: minTouchTarget, minWidth: minTouchTarget, justifyContent: 'center', paddingHorizontal: space[2], borderRadius: radius.full, borderWidth: 1.5 },
  commentBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44, minWidth: 44, justifyContent: 'center' },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: space[2], paddingVertical: 3, borderRadius: radius.full, alignSelf: 'flex-start' },
});
