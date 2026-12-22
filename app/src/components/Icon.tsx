import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { iconSize, useTheme, type ColorToken } from '@/theme';

export type IconName = ComponentProps<typeof Feather>['name'];

type Props = { name: IconName; size?: number | keyof typeof iconSize; color?: ColorToken | (string & {}) };

/** Outline icons (Feather: 24 px grid, round joins). Decorative: the text next to it carries the meaning. */
export function Icon({ name, size = 'lg', color = 'text' }: Props) {
  const { color: c } = useTheme();
  const px = typeof size === 'number' ? size : iconSize[size];
  const fill = color in c ? (c[color as ColorToken] as string) : color;
  return <Feather name={name} size={px} color={fill} aria-hidden />;
}

export type ActivityType = 'gym' | 'run' | 'walk' | 'cycle' | 'swim' | 'yoga' | 'sport' | 'climb' | 'other';
export const ACTIVITY_TYPES: ActivityType[] = ['gym', 'run', 'walk', 'cycle', 'swim', 'yoga', 'sport', 'climb', 'other'];

const ACTIVITY_GLYPH: Record<ActivityType, ComponentProps<typeof MaterialCommunityIcons>['name']> = {
  gym: 'dumbbell', run: 'run-fast', walk: 'walk', cycle: 'bike', swim: 'swim', yoga: 'yoga',
  sport: 'basketball', climb: 'image-filter-hdr', other: 'star-four-points-outline',
};

/** Activity-type glyph. Always paired with the activity name in text. */
export function ActivityIcon({ type, size = 24, color = 'text' }: { type: ActivityType; size?: number; color?: ColorToken | (string & {}) }) {
  const { color: c } = useTheme();
  const fill = color in c ? (c[color as ColorToken] as string) : color;
  return <MaterialCommunityIcons name={ACTIVITY_GLYPH[type] ?? 'star-four-points-outline'} size={size} color={fill} aria-hidden />;
}
