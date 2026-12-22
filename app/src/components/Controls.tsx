import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { minTouchTarget, radius, space, useTheme } from '@/theme';
import { Text } from './Text';
import { Icon, type IconName } from './Icon';
import { tap } from '@/lib/haptics';

/** Selectable chip. Single-choice groups use role "radio", multi-choice "checkbox". */
export function Chip({ label, selected, onPress, icon, leading, role = 'radio', disabled }: {
  label: string; selected: boolean; onPress: () => void; icon?: IconName; leading?: ReactNode; role?: 'radio' | 'checkbox'; disabled?: boolean;
}) {
  const { color } = useTheme();
  return (
    <Pressable
      accessibilityRole={role} accessibilityState={{ checked: selected, disabled }} accessibilityLabel={label} disabled={disabled}
      onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [
        styles.chip,
        { minHeight: minTouchTarget, borderColor: selected ? color.accent : color.divider, backgroundColor: selected ? color.accentSubtle : color.surface },
        pressed && { opacity: 0.8 }, disabled && { opacity: 0.4 },
      ]}
    >
      {leading}
      {icon ? <Icon name={icon} size="sm" color={selected ? 'accent' : 'textSecondary'} /> : null}
      {/* Same weight in both states, so selecting a chip never changes its width and shifts the row. */}
      <Text variant="callout" color={selected ? 'text' : 'textSecondary'} style={{ fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

/** Segmented control (tabs within a screen). Arrow-key and screen-reader friendly as a radio group. */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  const { color } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[styles.seg, { backgroundColor: color.surfaceMuted }]}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={o.label}
            onPress={() => { tap(); onChange(o.value); }}
            style={[styles.segItem, { minHeight: minTouchTarget }, on && { backgroundColor: color.surface, borderColor: color.divider, borderWidth: StyleSheet.hairlineWidth }]}
          >
            <Text variant="callout" color={on ? 'text' : 'textSecondary'} style={{ fontWeight: on ? '700' : '500' }} numberOfLines={1}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** − value + stepper with a big tabular number. */
export function Stepper({ value, min, max, onChange, label, format, step = 1 }: { value: number; min: number; max: number; onChange: (v: number) => void; label: string; format?: (v: number) => string; step?: number }) {
  const { color } = useTheme();
  const btn = (delta: number, icon: IconName, name: string) => {
    const disabled = value + delta < min || value + delta > max;
    return (
      <Pressable
        accessibilityRole="button" accessibilityLabel={`${name} ${label}`} accessibilityState={{ disabled }} disabled={disabled}
        onPress={() => { tap(); onChange(value + delta); }}
        style={({ pressed }) => [styles.stepBtn, { borderColor: color.borderStrong, borderBottomWidth: pressed ? 2 : 4 }, disabled && { opacity: 0.3 }]}
      >
        <Icon name={icon} size="lg" color="text" />
      </Pressable>
    );
  };
  return (
    <View style={styles.stepper} accessibilityLabel={`${label}: ${format ? format(value) : value}`} accessibilityRole="adjustable"
      accessibilityValue={{ min, max, now: value, text: format ? format(value) : String(value) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'increment' && value < max) onChange(Math.min(max, value + step));
        if (e.nativeEvent.actionName === 'decrement' && value > min) onChange(Math.max(min, value - step));
      }}
    >
      {btn(-step, 'minus', 'Decrease')}
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Text variant="display" style={{ fontVariant: ['tabular-nums'] }}>{value}</Text>
        {format ? <Text variant="footnote" color="textSecondary">{format(value)}</Text> : null}
      </View>
      {btn(step, 'plus', 'Increase')}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[4], borderRadius: radius.full, borderWidth: 1.5 },
  seg: { flexDirection: 'row', padding: 3, borderRadius: radius.md, gap: 3 },
  segItem: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md - 2, paddingHorizontal: space[2] },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  stepBtn: { width: 56, height: 56, borderRadius: radius.lg, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
