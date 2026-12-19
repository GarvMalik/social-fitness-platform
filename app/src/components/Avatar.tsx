import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { features } from '@/lib/features';
import { asAvatarConfig, avatarSvg } from '@/characters/avatar';
import { CharacterSvg } from '@/characters/CharacterSvg';
import { Text } from './Text';

type Props = { name: string; colorIndex: number; size?: number; avatar?: unknown };

/**
 * A person's avatar if they made one, otherwise their initial on a member colour.
 * Decorative: the name is always shown next to it.
 */
export function Avatar({ name, colorIndex, size = 40, avatar }: Props) {
  const { memberColors, color } = useTheme();
  const config = features.characters ? asAvatarConfig(avatar) : null;
  const key = config ? JSON.stringify(config) : null; // rows are refetched on focus; memo on content, not identity
  const xml = useMemo(() => (key ? avatarSvg(JSON.parse(key), size) : null), [key, size]);
  return (
    <View
      importantForAccessibility="no-hide-descendants" accessibilityElementsHidden
      style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }, !xml && { backgroundColor: memberColors[colorIndex % memberColors.length] }]}
    >
      {xml ? <CharacterSvg xml={xml} size={size} /> : <Text variant="headline" style={{ color: color.surface }}>{name.trim().charAt(0).toUpperCase()}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({ circle: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' } });
