import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useApi } from '@/lib/auth';
import { errorMessage } from '@/lib/errors';
import { tap } from '@/lib/haptics';
import { useLiveMates } from '@/lib/live';
import { useReducedMotion } from '@/lib/motion';
import { usePrefs } from '@/lib/prefs';
import { canCheer, cheersByPerson, liveMinutes, type LiveCheer, type LiveMate } from '@/data/live';
import type { ReactionKind } from '@/data/types';
import { copy } from '@/copy/en';
import { minTouchTarget, radius, space, useTheme } from '@/theme';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { useToast } from './Feedback';
import { ActionSheet } from './Sheet';
import { Text } from './Text';

const l = copy.workout.live;
const KINDS: ReactionKind[] = ['strong', 'clap', 'heart', 'smile'];

/** A small green dot that breathes (still when reduced motion is on). */
export function LiveDot({ size = 10 }: { size?: number }) {
  const { color } = useTheme();
  const reduced = useReducedMotion();
  const [o] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (reduced) { o.setValue(1); return; }
    const N = Platform.OS !== 'web';
    const a = Animated.loop(Animated.sequence([
      Animated.timing(o, { toValue: 0.35, duration: 900, useNativeDriver: N }),
      Animated.timing(o, { toValue: 1, duration: 900, useNativeDriver: N }),
    ]));
    a.start();
    return () => a.stop();
  }, [o, reduced]);
  return <Animated.View aria-hidden style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color.success, opacity: o }} />;
}

/**
 * Friends training right now, with a cheer button each. Shows nothing when nobody is, so it never nags.
 * `title` switches the heading (Home: "Training now"; in a workout: "Also training now").
 */
export function LiveNowCard({ title = l.nowTitle, hint }: { title?: string; hint?: string }) {
  const api = useApi();
  const toast = useToast();
  const { color } = useTheme();
  const { mates, reload } = useLiveMates();
  const [target, setTarget] = useState<LiveMate | null>(null);
  if (mates.length === 0) return null;

  const send = async (m: LiveMate, kind: ReactionKind) => {
    try {
      await api.sendCheer(m.userId, kind);
      toast({ message: l.sent(m.name, copy.reactions[kind].emoji) });
    } catch (e) {
      toast({ message: errorMessage(e), icon: 'info' });
    }
    reload();
  };

  return (
    <View style={[styles.card, { backgroundColor: color.surface, borderColor: color.divider }]}>
      <View style={styles.head}>
        <LiveDot />
        <Text variant="eyebrow" color="textSecondary" accessibilityRole="header">{title}</Text>
      </View>
      {hint ? <Text variant="footnote" color="textSecondary">{hint}</Text> : null}
      {mates.map((m) => {
        const min = liveMinutes(m.startedAt);
        const more = canCheer(m);
        return (
          <View key={m.userId} style={styles.row} accessible={false}>
            <View>
              <Avatar name={m.name} colorIndex={m.colorIndex} size={40} />
              <View style={[styles.badge, { borderColor: color.surface }]}><LiveDot size={10} /></View>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="headline" numberOfLines={1}>{m.name}</Text>
              <Text variant="footnote" color="textSecondary" numberOfLines={1}>{l.mateLine(m.exercise, min)}</Text>
            </View>
            {m.sent.length > 0 ? <Text variant="callout" aria-hidden>{m.sent.map((k) => copy.reactions[k].emoji).join('')}</Text> : null}
            <Pressable accessibilityRole="button" accessibilityLabel={more ? l.cheerLabel(m.name) : `${l.cheered}: ${m.name}`} accessibilityState={{ disabled: !more }}
              disabled={!more} onPress={() => { tap(); setTarget(m); }}
              style={({ pressed }) => [styles.cheer, { backgroundColor: more ? color.accentSubtle : color.surfaceMuted }, pressed && { opacity: 0.7 }]}>
              <Text variant="footnote" color={more ? 'accent' : 'textTertiary'} style={{ fontWeight: '700' }}>{more ? l.cheer : l.cheered}</Text>
            </Pressable>
          </View>
        );
      })}
      <ActionSheet visible={!!target} title={target ? l.cheerTitle(target.name) : ''} onClose={() => setTarget(null)}
        actions={KINDS.map((k) => ({ label: `${copy.reactions[k].emoji}  ${copy.reactions[k].label}`, icon: 'send' as const, onPress: () => { if (target) send(target, k); } }))} />
    </View>
  );
}

/** Asked once, inside your first workout: share that you're training, or keep it private. */
export function LiveOptIn() {
  const [prefs, update] = usePrefs();
  const { color } = useTheme();
  if (prefs.liveShare !== null) return null;
  return (
    <View style={[styles.card, { backgroundColor: color.accentSubtle, borderColor: 'transparent' }]}>
      <View style={styles.head}>
        <LiveDot />
        <Text variant="headline" accessibilityRole="header">{l.optTitle}</Text>
      </View>
      <Text variant="footnote" color="textSecondary">{l.optBody}</Text>
      <View style={styles.buttons}>
        <View style={{ flex: 1 }}><Button label={l.optYes} size="sm" onPress={() => update({ liveShare: true })} /></View>
        <View style={{ flex: 1 }}><Button label={l.optNo} size="sm" variant="secondary" onPress={() => update({ liveShare: false })} /></View>
      </View>
    </View>
  );
}

/** In the workout header: "Live for friends" while sharing, with a way to stop; a quiet way to start otherwise. */
export function LiveStatus() {
  const [prefs, update] = usePrefs();
  const { color } = useTheme();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  if (prefs.liveShare === null) return null;
  const on = prefs.liveShare;
  return (
    <>
      <Pressable hitSlop={6} accessibilityRole="button" accessibilityLabel={on ? l.onLabel : l.start} onPress={() => { tap(); if (on) setOpen(true); else update({ liveShare: true }); }}
        style={({ pressed }) => [styles.pill, { backgroundColor: on ? color.successSubtle : color.surfaceMuted }, pressed && { opacity: 0.7 }]}>
        {on ? <LiveDot size={8} /> : null}
        <Text variant="caption" color={on ? 'text' : 'textSecondary'} style={{ fontWeight: '700' }}>{on ? l.on : l.start}</Text>
      </Pressable>
      <ActionSheet visible={open} title={l.onLabel} onClose={() => setOpen(false)}
        actions={[{ label: l.stop, icon: 'eye-off', onPress: () => { update({ liveShare: false }); toast({ message: l.stopped }); } }]} />
    </>
  );
}

/** Who cheered you in this workout, one chip per friend. */
export function CheersStrip({ cheers }: { cheers: readonly LiveCheer[] }) {
  const { color } = useTheme();
  const people = cheersByPerson(cheers);
  if (people.length === 0) return null;
  const label = `${l.cheers}: ${people.map((p) => `${p.name} ${p.kinds.map((k) => copy.reactions[k].label).join(', ')}`).join('; ')}`;
  return (
    <View style={styles.strip} accessible accessibilityLabel={label}>
      <Text variant="caption" color="textSecondary" style={{ fontWeight: '700' }}>{l.cheers}</Text>
      {people.map((p) => (
        <View key={p.userId} style={[styles.chip, { backgroundColor: color.celebrateSubtle }]}>
          <Avatar name={p.name} colorIndex={p.colorIndex} size={20} />
          <Text variant="caption" style={{ fontWeight: '700' }}>{p.name}</Text>
          <Text variant="caption">{p.kinds.map((k) => copy.reactions[k].emoji).join('')}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, padding: space[4], gap: space[3] },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  badge: { position: 'absolute', right: -2, bottom: -2, borderWidth: 2, borderRadius: radius.full },
  cheer: { minHeight: minTouchTarget, minWidth: minTouchTarget + 20, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space[3] },
  buttons: { flexDirection: 'row', gap: space[2] },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', minHeight: 32, paddingHorizontal: space[3], borderRadius: radius.full },
  strip: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[1] },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 2, paddingRight: space[2], paddingVertical: 2, borderRadius: radius.full },
});
