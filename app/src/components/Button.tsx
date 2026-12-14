import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { minTouchTarget, radius, space, typeStyle, useTheme } from '@/theme';
import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'quiet';
  loading?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
};

/** Buttons: primary (one per screen), secondary (outlined), quiet (text only). */
export function Button({ label, onPress, variant = 'primary', loading, disabled, accessibilityHint }: Props) {
  const { color } = useTheme();
  const inactive = disabled || loading;
  const bg = variant === 'primary' ? color.accent : 'transparent';
  const fg = variant === 'primary' ? 'onAccent' : 'accent';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: bg, minHeight: Math.max(minTouchTarget, 48) },
        variant === 'secondary' && { borderWidth: 1.5, borderColor: color.borderStrong },
        pressed && { opacity: 0.75 },
        inactive && !loading && { opacity: 0.45 },
      ]}
    >
      <View style={styles.row}>
        {loading ? <ActivityIndicator color={color[fg]} /> : <Text variant="headline" color={fg} style={typeStyle('headline')}>{label}</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.md, paddingHorizontal: space[5], justifyContent: 'center' },
  row: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: space[2] },
});
