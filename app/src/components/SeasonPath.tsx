import { StyleSheet, View } from 'react-native';
import { radius, space, useTheme } from '@/theme';
import type { WeekStatus } from '@/data/types';
import { Text } from './Text';
import { Icon } from './Icon';

/**
 * The season as a path of week stones (after Duolingo's learning path, but for a group and weekly).
 * Done strong = filled with a star, done = quiet stone, current = raised accent stone, future = outline.
 * The target stone sits at the end. Week stones zig-zag gently so it reads as a path, not a table.
 */
export function SeasonPath({ total, weeks, current, target }: { total: number; weeks: WeekStatus[]; current: number | null; target: number }) {
  const { color } = useTheme();
  const by = new Map(weeks.map((w) => [w.week, w]));
  const strongCount = weeks.filter((w) => w.strong && (current === null || w.week <= current)).length;
  const offsets = [0, 36, 56, 36, 0, -36, -56, -36];
  return (
    <View style={{ alignItems: 'center', gap: space[3] }} accessible accessibilityLabel={`Season path: ${strongCount} strong weeks of a target of ${target}. Week ${current ?? 1} of ${total}.`}>
      {Array.from({ length: total }, (_, i) => i + 1).map((week) => {
        const st = by.get(week);
        const isCurrent = week === current;
        const future = current !== null && week > current;
        const strong = !!st?.strong && !future;
        const face = strong ? color.celebrate : isCurrent ? color.accent : future ? color.surface : color.surfaceMuted;
        const lip = strong ? color.celebrateShade : isCurrent ? color.accentShade : color.borderStrong;
        const size = isCurrent ? 72 : 60;
        return (
          <View key={week} style={{ transform: [{ translateX: offsets[(week - 1) % offsets.length] ?? 0 }], alignItems: 'center' }}>
            <View style={[styles.stone, { width: size, height: size, borderRadius: size / 2, backgroundColor: face, borderBottomColor: lip, borderColor: future ? color.borderStrong : lip, borderWidth: future ? 2 : 0, borderBottomWidth: future ? 2 : 6 }]}>
              {strong ? <Icon name="star" size={26} color="onCelebrate" /> : isCurrent ? <Icon name="zap" size={28} color="onAccent" /> : future ? <Text variant="headline" color="textTertiary">{week}</Text> : <Icon name="check" size={24} color="textSecondary" />}
            </View>
            <Text variant="caption" color={isCurrent ? 'accent' : 'textTertiary'} style={{ marginTop: 4, fontWeight: isCurrent ? '700' : '500' }}>
              {isCurrent ? `Week ${week} · now` : `Week ${week}`}
            </Text>
          </View>
        );
      })}
      <View style={[styles.goal, { borderColor: color.celebrate, backgroundColor: color.celebrateSubtle }]}>
        <Icon name="flag" size={18} color="text" />
        <Text variant="callout" style={{ fontWeight: '700' }}>{`Goal: ${target} strong weeks`}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stone: { alignItems: 'center', justifyContent: 'center' },
  goal: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[4], paddingVertical: space[2], borderRadius: radius.full, borderWidth: 2, marginTop: space[2] },
});
