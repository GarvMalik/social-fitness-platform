import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { minTouchTarget, radius, space, typeStyle, useTheme } from '@/theme';
import { Text } from './Text';

type Props = TextInputProps & { label: string; error?: string | null; helper?: string };

/** Labelled text input. The label is always visible (never placeholder-only) and errors are announced. */
export function TextField({ label, error, helper, style, ...rest }: Props) {
  const { color } = useTheme();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? color.error : focused ? color.accent : color.borderStrong;
  return (
    <View style={styles.wrap}>
      <Text variant="footnote" color="textSecondary">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={color.textTertiary}
        onFocus={(e) => { setFocused(true); rest.onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); rest.onBlur?.(e); }}
        style={[
          typeStyle('body'),
          styles.input,
          { color: color.text, backgroundColor: color.surface, borderColor, minHeight: Math.max(minTouchTarget, 48), borderWidth: focused || error ? 2 : 1.5 },
          style,
        ]}
        {...rest}
      />
      {error ? (
        <Text variant="footnote" color="error" accessibilityLiveRegion="polite" accessibilityRole="alert">{error}</Text>
      ) : helper ? (
        <Text variant="footnote" color="textTertiary">{helper}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space[1] },
  input: { borderRadius: radius.md, paddingHorizontal: space[4], paddingVertical: space[3] },
});
