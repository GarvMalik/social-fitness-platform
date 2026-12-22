import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { asAvatarConfig, avatarSvg } from '@/characters/avatar';
import { CharacterSvg } from '@/characters/CharacterSvg';
import { memberColor, useTheme, radius } from '@/theme';
import { Text } from './Text';
import { Icon } from './Icon';

export type AvatarState = 'none' | 'met' | 'progress' | 'paused' | 'notYet';

type Props = { name: string; colorIndex: number; size?: number; state?: AvatarState; avatar?: unknown };

/**
 * The person's avatar if they made one (docs/characters/AVATAR_SYSTEM.md), otherwise their initial on their member colour.
 * A ring shows this week's state; a small badge repeats it as a shape (check = met, pause bars = paused) so colour is
 * never the only signal. Decorative: names are always shown nearby.
 */
export function Avatar({ name, colorIndex, size = 40, state = 'none', avatar }: Props) {
  const { memberColors, color } = useTheme();
  const ring = state === 'met' ? color.success : state === 'progress' ? color.accent : state === 'paused' ? color.borderStrong : state === 'notYet' ? color.divider : null;
  const inner = ring ? size - 8 : size;
  const initial = (name.trim().charAt(0) || '?').toUpperCase();
  const config = asAvatarConfig(avatar);
  const key = config ? JSON.stringify(config) : null; // rows are refetched on focus: memo on content, not identity
  const xml = useMemo(() => (key ? avatarSvg(JSON.parse(key), inner) : null), [key, inner]);
  return (
    <View aria-hidden style={{ width: size, height: size }}>
      <View style={[styles.center, { width: size, height: size, borderRadius: size / 2 }, ring && { borderWidth: 2.5, borderColor: ring, borderStyle: state === 'paused' ? 'dashed' : 'solid' }]}>
        <View style={[styles.center, { width: inner, height: inner, borderRadius: inner / 2, overflow: 'hidden', opacity: state === 'paused' ? 0.55 : 1 }, !xml && { backgroundColor: memberColor(memberColors, colorIndex) }]}>
          {xml ? <CharacterSvg xml={xml} size={inner} />
            : <Text variant={inner >= 48 ? 'title2' : 'headline'} style={{ color: color.surface, fontSize: Math.round(inner * 0.42), lineHeight: Math.round(inner * 0.5) }}>{initial}</Text>}
        </View>
      </View>
      {state === 'met' || state === 'paused' ? (
        <View style={[styles.badge, { backgroundColor: state === 'met' ? color.success : color.borderStrong, borderColor: color.bg }]}>
          <Icon name={state === 'met' ? 'check' : 'pause'} size={10} color={color.surface} />
        </View>
      ) : null}
    </View>
  );
}

/** Overlapping avatars, e.g. who reacted. Shows up to `max` and a +N. */
export function AvatarStack({ people, size = 28, max = 4 }: { people: { name: string; colorIndex: number; avatar?: unknown }[]; size?: number; max?: number }) {
  const { color } = useTheme();
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <View style={{ flexDirection: 'row' }} aria-hidden>
      {shown.map((p, i) => (
        <View key={i} style={{ marginLeft: i === 0 ? 0 : -size * 0.3, borderRadius: size, borderWidth: 2, borderColor: color.bg }}>
          <Avatar name={p.name} colorIndex={p.colorIndex} size={size} avatar={p.avatar} />
        </View>
      ))}
      {extra > 0 ? (
        <View style={[styles.center, { marginLeft: -size * 0.3, width: size + 4, height: size + 4, borderRadius: size, backgroundColor: color.surfaceMuted, borderWidth: 2, borderColor: color.bg }]}>
          <Text variant="caption" color="textSecondary">+{extra}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', right: -2, bottom: -2, width: 18, height: 18, borderRadius: radius.full, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
