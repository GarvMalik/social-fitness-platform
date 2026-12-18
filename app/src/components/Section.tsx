import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { minTouchTarget, radius, space, useTheme, type ColorToken } from '@/theme';
import { Text } from './Text';
import { Icon, type IconName } from './Icon';
import { tap } from '@/lib/haptics';

/** A titled group of content: eyebrow, optional title, optional trailing action. */
export function Section({ eyebrow, title, hint, action, children, gap = space[3] }: {
  eyebrow?: string; title?: string; hint?: string; action?: { label: string; onPress: () => void }; children: ReactNode; gap?: number;
}) {
  return (
    <View style={{ gap }}>
      {eyebrow || title || hint || action ? (
        <View style={styles.head}>
          <View style={{ flex: 1, gap: 2 }}>
            {eyebrow ? <Text variant="eyebrow" color="textTertiary">{eyebrow}</Text> : null}
            {title ? <Text variant="title2">{title}</Text> : null}
            {hint ? <Text variant="footnote" color="textSecondary">{hint}</Text> : null}
          </View>
          {action ? <LinkButton label={action.label} onPress={action.onPress} /> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

export function LinkButton({ label, onPress, color = 'accent' }: { label: string; onPress: () => void; color?: ColorToken }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => { tap(); onPress(); }} hitSlop={{ left: 8, right: 8 }} style={({ pressed }) => [styles.link, { minHeight: minTouchTarget, justifyContent: 'center' }, pressed && { opacity: 0.6 }]}>
      <Text variant="callout" color={color} style={{ fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

type RowProps = {
  title: string;
  subtitle?: string;
  icon?: IconName;
  iconColor?: ColorToken;
  leading?: ReactNode;
  value?: string;
  trailing?: ReactNode;
  onPress?: () => void;
  chevron?: boolean;
  destructive?: boolean;
  accessibilityHint?: string;
};

/** One line in a list: leading icon or avatar, title, subtitle, trailing value or chevron. */
export function ListRow({ title, subtitle, icon, iconColor, leading, value, trailing, onPress, chevron = !!onPress, destructive, accessibilityHint }: RowProps) {
  const { color } = useTheme();
  const content = (
    <>
      {leading ?? (icon ? (
        <View style={[styles.iconWell, { backgroundColor: destructive ? 'transparent' : color.surfaceMuted }]}>
          <Icon name={icon} size="md" color={destructive ? 'error' : iconColor ?? 'textSecondary'} />
        </View>
      ) : null)}
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="body" color={destructive ? 'error' : 'text'}>{title}</Text>
        {subtitle ? <Text variant="footnote" color="textSecondary">{subtitle}</Text> : null}
      </View>
      {value ? <Text variant="callout" color="textSecondary" style={{ fontVariant: ['tabular-nums'] }}>{value}</Text> : null}
      {trailing}
      {chevron ? <Icon name="chevron-right" size="md" color="textTertiary" /> : null}
    </>
  );
  if (!onPress) return <View style={[styles.row, { minHeight: minTouchTarget }]}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={[title, subtitle, value].filter(Boolean).join(', ')} accessibilityHint={accessibilityHint}
      onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [styles.row, { minHeight: minTouchTarget }, pressed && { backgroundColor: color.surfaceMuted }]}
    >
      {content}
    </Pressable>
  );
}

/** A list of rows on one surface, separated by hairlines. */
export function RowGroup({ children }: { children: ReactNode }) {
  const { color } = useTheme();
  const items = (Array.isArray(children) ? children : [children]).flat().filter(Boolean);
  return (
    <View style={[styles.group, { backgroundColor: color.surface, borderColor: color.divider }]}>
      {items.map((child, i) => (
        <View key={i} style={i > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.divider } : null}>{child}</View>
      ))}
    </View>
  );
}

export function SwitchRow({ title, subtitle, value, onValueChange, disabled }: { title: string; subtitle?: string; value: boolean; onValueChange: (v: boolean) => void; disabled?: boolean }) {
  const { color } = useTheme();
  return (
    <Pressable
      accessible={false} disabled={disabled} onPress={() => { tap(); onValueChange(!value); }}
      style={[styles.row, { minHeight: minTouchTarget }, disabled && { opacity: 0.5 }]}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text>{title}</Text>
        {subtitle ? <Text variant="footnote" color="textSecondary">{subtitle}</Text> : null}
      </View>
      <Switch
        value={value} onValueChange={(v) => { tap(); onValueChange(v); }} disabled={disabled} accessibilityLabel={title} accessibilityHint={subtitle}
        trackColor={{ true: color.accent, false: color.borderStrong }} thumbColor={color.surface}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-end', gap: space[3] },
  link: { minHeight: 32, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[4], paddingVertical: space[3] },
  iconWell: { width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  group: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
});
