import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { formatKm } from '@/data/effort';
import { formatElapsed } from '@/data/workout';
import { tap } from '@/lib/haptics';
import { activeMs, distanceOf, useTrack } from '@/lib/trackStore';
import { useNow } from '@/lib/workoutStore';
import { copy } from '@/copy/en';
import { minTouchTarget, radius, space, useTheme } from '@/theme';
import { Card } from './Card';
import { ActivityIcon, Icon, type ActivityType } from './Icon';
import { Text } from './Text';

const t = copy.track;

/** The check-in's way into tracking a walk, run or ride, or back to the one running. */
export function StartTrackCard({ type, onStart }: { type: ActivityType; onStart: () => void }) {
  const track = useTrack();
  const { color } = useTheme();
  const label = track ? t.back : t.start(copy.checkIn.types[type]);
  return (
    <Card onPress={onStart} accessibilityLabel={track ? label : `${label}. ${t.startBody}`} style={styles.card}>
      <View style={[styles.icon, { backgroundColor: color.accent }]}><ActivityIcon type={track?.type ?? type} size={24} color="onAccent" /></View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="headline">{label}</Text>
        <Text variant="footnote" color="textSecondary">{t.startBody}</Text>
      </View>
      <Icon name="chevron-right" size="md" color="textTertiary" />
    </Card>
  );
}

/** Above the tab bar while a walk, run or ride is being tracked. */
export function TrackMiniBar() {
  const track = useTrack();
  const now = useNow(!!track && track.status === 'running');
  const { color } = useTheme();
  if (!track) return null;
  const running = track.status === 'running';
  const summary = `${formatElapsed(activeMs(track, now))} · ${formatKm(distanceOf(track))} ${t.km}`;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={`${running ? t.live : t.paused}. ${summary}`} accessibilityHint={t.openHint}
      onPress={() => { tap(); router.push('/track'); }}
      style={({ pressed }) => [styles.mini, { backgroundColor: color.surface, borderColor: color.divider }, pressed && { opacity: 0.85 }]}
    >
      <View style={[styles.miniIcon, { backgroundColor: color.accentSubtle }]}><Icon name="chevron-up" size="md" color="accent" /></View>
      <View style={{ flex: 1, gap: 1 }}>
        <View style={styles.miniTop}>
          <View style={[styles.dot, { backgroundColor: running ? color.success : color.textTertiary }]} />
          <Text variant="footnote" style={{ fontWeight: '700' }}>{running ? t.live : t.paused}</Text>
          <Text variant="footnote" color="textSecondary">{copy.checkIn.types[track.type]}</Text>
        </View>
        <Text variant="footnote" color="textSecondary" style={{ fontVariant: ['tabular-nums'] }}>{summary}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  icon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  // Same shape as the workout's mini bar.
  mini: { flexDirection: 'row', alignItems: 'center', gap: space[3], marginHorizontal: space[3], marginBottom: space[2], paddingHorizontal: space[3], paddingVertical: space[2],
    borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, minHeight: minTouchTarget + 8, maxWidth: 560, alignSelf: 'center', width: '94%' },
  miniIcon: { width: 36, height: 36, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  miniTop: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  dot: { width: 8, height: 8, borderRadius: radius.full },
});
