import { useColorScheme, Platform, type TextStyle } from 'react-native';
import tokens from './tokens.json';

export type ColorScheme = 'light' | 'dark';
export type ColorToken = keyof typeof tokens.color.light;
export type TypeToken = keyof typeof tokens.type;
export type SpaceToken = keyof typeof tokens.space;

export const space = tokens.space as Record<SpaceToken, number>;
export const radius = tokens.radius;
/** Colours over camera and photos, the same in both themes. */
export const photo = tokens.color.photo;
export const layout = tokens.layout;
export const motion = tokens.motion;
export const iconSize = tokens.icon.size;

/** Font files loaded at start-up (see app/_layout.tsx). Keys are the family names used in styles. */
export const displayFonts = tokens.font.display as Record<'600' | '700' | '800', string>;

/** Minimum touch target for the current platform (44pt iOS, 48dp Android). */
export const minTouchTarget = Platform.OS === 'android' ? layout.minTouchTargetAndroid : layout.minTouchTarget;

type TypeDef = { size: number; lineHeight: number; weight: string; letterSpacing: number; numeric?: boolean; family?: 'display'; uppercase?: boolean };

export function typeStyle(name: TypeToken): TextStyle {
  const t = tokens.type[name] as TypeDef;
  const display = t.family === 'display';
  return {
    fontSize: t.size,
    lineHeight: t.lineHeight,
    // Custom fonts ship one file per weight; on Android a fontWeight on top of a custom family can fall back to Roboto.
    ...(display
      ? { fontFamily: displayFonts[t.weight as '600' | '700' | '800'] ?? displayFonts['700'], ...(Platform.OS === 'web' ? { fontWeight: t.weight as TextStyle['fontWeight'] } : null) }
      : { fontWeight: t.weight as TextStyle['fontWeight'] }),
    letterSpacing: t.letterSpacing,
    ...(t.uppercase ? { textTransform: 'uppercase' } : null),
    ...(t.numeric ? { fontVariant: ['tabular-nums'] } : null),
  };
}

export function useTheme() {
  const scheme: ColorScheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return {
    scheme,
    color: tokens.color[scheme],
    memberColors: tokens.color.member[scheme],
  };
}

export type Theme = ReturnType<typeof useTheme>;

/** Member colour for an index (wraps around the 8-colour palette). */
export function memberColor(colors: readonly string[], index: number): string {
  return colors[((index % colors.length) + colors.length) % colors.length] ?? colors[0]!;
}
