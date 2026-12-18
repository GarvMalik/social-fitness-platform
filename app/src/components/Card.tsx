import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { minTouchTarget, radius, space, useTheme } from '@/theme';
import { tap } from '@/lib/haptics';

type Tone = 'surface' | 'accent' | 'celebrate' | 'success' | 'muted';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  tone?: Tone;
  padded?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

/** A discrete object (a group, a check-in, a recap). Flat surface with a hairline; tinted tones for moments. */
export function Card({ children, onPress, tone = 'surface', padded = true, accessibilityLabel, accessibilityHint, style }: Props) {
  const { color } = useTheme();
  const bg = { surface: color.surface, accent: color.accentSubtle, celebrate: color.celebrateSubtle, success: color.successSubtle, muted: color.surfaceMuted }[tone];
  const base = [styles.card, { backgroundColor: bg, borderColor: tone === 'surface' ? color.divider : 'transparent' }, padded && styles.padded, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityHint={accessibilityHint}
      onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [...base, { minHeight: minTouchTarget }, pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  padded: { padding: space[4], gap: space[3] },
});
