import { Text as RNText, type TextProps } from 'react-native';
import { typeStyle, useTheme, type ColorToken, type TypeToken } from '@/theme';

type Props = TextProps & {
  variant?: TypeToken;
  color?: ColorToken;
  align?: 'left' | 'center' | 'right';
};

const HEADINGS: TypeToken[] = ['hero', 'display', 'title1', 'title2', 'timer'];

/** The only text primitive. Sizes come from type tokens; Dynamic Type scaling stays on (capped for big headings). */
export function Text({ variant = 'body', color = 'text', align, style, ...rest }: Props) {
  const theme = useTheme();
  const isHeading = HEADINGS.includes(variant);
  return (
    <RNText
      accessibilityRole={isHeading ? 'header' : undefined}
      maxFontSizeMultiplier={isHeading || variant === 'stat' ? 1.5 : 2}
      style={[typeStyle(variant), { color: theme.color[color] as string }, align ? { textAlign: align } : null, style]}
      {...rest}
    />
  );
}
