import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { minTouchTarget, photo, radius, space, useTheme, type ColorToken } from '@/theme';
import { Text } from './Text';
import { Icon, type IconName } from './Icon';
import { tap } from '@/lib/haptics';

type Variant = 'primary' | 'celebrate' | 'secondary' | 'quiet' | 'danger';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  size?: 'md' | 'sm';
  loading?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

const LIP = 4;

/**
 * Tactile buttons. Primary and celebrate have a darker "lip" under them that compresses when pressed
 * (a physical, game-like press, after Duolingo), secondary is outlined with a softer lip, quiet is text only.
 */
export function Button({ label, onPress, variant = 'primary', icon, size = 'md', loading, disabled, accessibilityHint, style }: Props) {
  const { color } = useTheme();
  const inactive = disabled || loading;
  const solid = variant === 'primary' || variant === 'celebrate';
  const face = variant === 'primary' ? color.accent : variant === 'celebrate' ? color.celebrate : variant === 'secondary' ? color.surface : 'transparent';
  const lip = variant === 'primary' ? color.accentShade : variant === 'celebrate' ? color.celebrateShade : variant === 'secondary' ? color.borderStrong : 'transparent';
  const fg: ColorToken = variant === 'primary' ? 'onAccent' : variant === 'celebrate' ? 'onCelebrate' : variant === 'danger' ? 'error' : 'accent';
  const height = size === 'sm' ? 40 : Math.max(minTouchTarget, 52);
  const hasLip = solid || variant === 'secondary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={() => { tap(); onPress(); }}
      hitSlop={size === 'sm' ? 4 : 0}
      style={[{ minHeight: height + (hasLip ? LIP : 0) }, style]}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.face,
            {
              backgroundColor: face,
              minHeight: height,
              borderRadius: size === 'sm' ? radius.md : radius.lg,
              paddingHorizontal: size === 'sm' ? space[3] : space[5],
              marginTop: hasLip && pressed ? LIP - 1 : 0,
              borderBottomWidth: hasLip ? (pressed ? 1 : LIP) : 0,
              borderBottomColor: lip,
            },
            variant === 'secondary' && { borderWidth: 2, borderColor: color.borderStrong, borderBottomWidth: pressed ? 2 : LIP },
            !hasLip && pressed && { backgroundColor: color.surfaceMuted },
            inactive && !loading && { opacity: 0.45 },
          ]}
        >
          {loading ? (
            <ActivityIndicator color={color[fg] as string} />
          ) : (
            <>
              {icon ? <Icon name={icon} size={size === 'sm' ? 'sm' : 'md'} color={fg} /> : null}
              <Text variant={size === 'sm' ? 'callout' : 'headline'} color={fg} style={styles.label} numberOfLines={2}>{label}</Text>
            </>
          )}
        </View>
      )}
    </Pressable>
  );
}

/** Round icon-only button. `label` is required: it is the accessible name. */
export function IconButton({ icon, label, onPress, tone = 'plain', size = 44 }: { icon: IconName; label: string; onPress: () => void; tone?: 'plain' | 'filled' | 'onPhoto'; size?: number }) {
  const { color } = useTheme();
  const bg = tone === 'filled' ? color.surfaceMuted : tone === 'onPhoto' ? photo.scrim : 'transparent';
  const fg = tone === 'onPhoto' ? photo.ink : 'text';
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} onPress={() => { tap(); onPress(); }} hitSlop={6}
      style={({ pressed }) => [styles.iconBtn, { width: Math.max(size, minTouchTarget), height: Math.max(size, minTouchTarget), backgroundColor: bg }, pressed && { opacity: 0.6 }]}
    >
      <Icon name={icon} size={22} color={fg} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  face: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[2] },
  label: { fontWeight: '700', textAlign: 'center' },
  iconBtn: { borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
});
