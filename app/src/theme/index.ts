import { useColorScheme, Platform, type TextStyle } from 'react-native';
import tokens from './tokens.json';

export type ColorScheme = 'light' | 'dark';
export type ColorToken = keyof typeof tokens.color.light;
export type TypeToken = keyof typeof tokens.type;
export type SpaceToken = keyof typeof tokens.space;

export const space = tokens.space as Record<SpaceToken, number>;
export const radius = tokens.radius;
export const layout = tokens.layout;
export const motion = tokens.motion;
export const iconSize = tokens.icon.size;

/** Minimum touch target for the current platform (44pt iOS, 48dp Android). */
export const minTouchTarget = Platform.OS === 'android' ? layout.minTouchTargetAndroid : layout.minTouchTarget;

export function typeStyle(name: TypeToken): TextStyle {
  const t = tokens.type[name] as { size: number; lineHeight: number; weight: string; letterSpacing: number; numeric?: boolean };
  return {
    fontSize: t.size,
    lineHeight: t.lineHeight,
    fontWeight: t.weight as TextStyle['fontWeight'],
    letterSpacing: t.letterSpacing,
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
