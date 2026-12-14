import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { Text } from './Text';

/** Initial on a member colour. Decorative: the name is always shown next to it. */
export function Avatar({ name, colorIndex, size = 40 }: { name: string; colorIndex: number; size?: number }) {
  const { memberColors, color } = useTheme();
  return (
    <View
      importantForAccessibility="no-hide-descendants" accessibilityElementsHidden
      style={[styles.circle, { width: size, height: size, borderRadius: size / 2, backgroundColor: memberColors[colorIndex % memberColors.length] }]}
    >
      <Text variant="headline" style={{ color: color.surface }}>{name.trim().charAt(0).toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({ circle: { alignItems: 'center', justifyContent: 'center' } });
