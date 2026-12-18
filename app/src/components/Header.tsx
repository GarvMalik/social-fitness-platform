import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { radius, space, useTheme } from '@/theme';
import { copy } from '@/copy/en';
import { useAuth } from '@/lib/auth';
import { tap } from '@/lib/haptics';
import { Text } from './Text';
import { Icon } from './Icon';

/** Large screen title for tab roots: eyebrow, title, optional trailing element. */
export function PageHeader({ eyebrow, title, trailing }: { eyebrow?: string; title: string; trailing?: ReactNode }) {
  return (
    <View style={styles.head}>
      <View style={{ flex: 1, gap: 2 }}>
        {eyebrow ? <Text variant="eyebrow" color="textTertiary">{eyebrow}</Text> : null}
        <Text variant="title1">{title}</Text>
      </View>
      {trailing}
    </View>
  );
}

/** Visible reminder that nothing is real or saved in demo mode, with a way out. */
export function DemoBanner() {
  const { mode, signOut } = useAuth();
  const { color } = useTheme();
  if (mode !== 'demo') return null;
  return (
    <View style={[styles.banner, { backgroundColor: color.celebrateSubtle }]} accessibilityRole="summary">
      <Icon name="eye" size="sm" color="text" />
      <Text variant="footnote" style={{ flex: 1, fontWeight: '600' }}>{`${copy.demo.banner} · ${copy.signIn.demoHint}`}</Text>
      <Pressable accessibilityRole="button" onPress={() => { tap(); signOut(); }} style={{ minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' }}>
        <Text variant="footnote" color="accent" style={{ fontWeight: '700' }}>{copy.demo.exit}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-end', gap: space[3] },
  banner: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[3], paddingVertical: space[2], borderRadius: radius.md },
});
