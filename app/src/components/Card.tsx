import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { minTouchTarget, radius, space, useTheme } from '@/theme';

type Props = { children: ReactNode; onPress?: () => void; accessibilityLabel?: string; accessibilityHint?: string };

/** Flat surface with a hairline border. Pressable when onPress is given. */
export function Card({ children, onPress, accessibilityLabel, accessibilityHint }: Props) {
  const { color } = useTheme();
  const style = [styles.card, { backgroundColor: color.surface, borderColor: color.divider }];
  if (!onPress) return <View style={style}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityHint={accessibilityHint}
      onPress={onPress} style={({ pressed }) => [...style, { minHeight: minTouchTarget }, pressed && { backgroundColor: color.surfaceMuted }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: space[4], gap: space[1] },
});
