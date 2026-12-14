import { Text as RNText, type TextProps } from 'react-native';
import { typeStyle, useTheme, type ColorToken, type TypeToken } from '@/theme';

type Props = TextProps & {
  variant?: TypeToken;
  color?: Extract<ColorToken, 'text' | 'textSecondary' | 'textTertiary' | 'accent' | 'onAccent' | 'error' | 'success' | 'onCelebrate'>;
};

/** The only text primitive. Font sizes come from type tokens; Dynamic Type scaling stays enabled. */
export function Text({ variant = 'body', color = 'text', style, ...rest }: Props) {
  const theme = useTheme();
  const isHeading = variant === 'display' || variant === 'title1' || variant === 'title2';
  return (
    <RNText
      accessibilityRole={isHeading ? 'header' : undefined}
      maxFontSizeMultiplier={isHeading ? 1.6 : undefined}
      style={[typeStyle(variant), { color: theme.color[color] }, style]}
      {...rest}
    />
  );
}
