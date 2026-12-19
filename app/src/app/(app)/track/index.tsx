import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button, IconButton } from '@/components/Button';
import { InlineError } from '@/components/Feedback';
import { PandaSays } from '@/components/Mascot';
import { ACTIVITY_TYPES, type ActivityType } from '@/components/Icon';
import { formatKm, formatPace, isTrackable } from '@/data/effort';
import { formatElapsed } from '@/data/workout';
import { closeModal } from '@/lib/nav';
import { tap } from '@/lib/haptics';
import { activeMs, distanceOf, trackStore, useTrack, type StartResult } from '@/lib/trackStore';
import { useNow } from '@/lib/workoutStore';
import { copy } from '@/copy/en';
import { minTouchTarget, radius, space, useTheme } from '@/theme';

const t = copy.track;

const problem = (r: StartResult) => (r === 'denied' ? t.denied : r === 'unavailable' ? t.unavailable : null);

/** Tracks a walk, run or ride live: time, distance and pace, with pause and finish. */
export default function Track() {
  const params = useLocalSearchParams<{ type?: string }>();
  const asked = ACTIVITY_TYPES.find((a) => a === params.type);
  const type: ActivityType = asked && isTrackable(asked) ? asked : 'walk';
  const track = useTrack();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);

  const start = async () => {
    setBusy(true); setError(null);
    setError(problem(await trackStore.start(type)));
    setBusy(false);
  };

  if (!track) {
    return (
      <Screen edges={['top', 'bottom']} gap={space[5]} footer={<Button label={t.go} icon="play" onPress={start} loading={busy} />}>
        <Header />
        <PandaSays mood="run" text={t.ready(copy.checkIn.types[type])} size={88} />
        <InlineError message={error} />
        <Text variant="body" color="textSecondary">{t.startBody}</Text>
        <Text variant="footnote" color="textSecondary">{t.keepOpen}</Text>
      </Screen>
    );
  }
  return <Live sure={sure} setSure={setSure} error={error} setError={setError} />;
}

function Header() {
  return (
    <View style={styles.head}>
      <IconButton icon="chevron-down" label={t.collapse} tone="filled" onPress={closeModal} />
    </View>
  );
}

function Live({ sure, setSure, error, setError }: { sure: boolean; setSure: (v: boolean) => void; error: string | null; setError: (v: string | null) => void }) {
  const track = useTrack()!;
  const running = track.status === 'running';
  useScreenAwake();
  const now = useNow(running);
  const { color } = useTheme();
  const ms = activeMs(track, now);
  const distance = distanceOf(track);
  const pace = formatPace(distance, ms / 1000);
  const hasFix = track.parts.some((p) => p.length > 0);

  const discard = () => {
    if (!sure) { setSure(true); return; }
    trackStore.clear();
    closeModal();
  };

  return (
    <Screen edges={['top', 'bottom']} gap={space[5]} footer={
      <View style={{ gap: space[2] }}>
        <View style={styles.controls}>
          <Button
            label={running ? t.pause : t.resume} icon={running ? 'pause' : 'play'} variant="secondary" style={{ flex: 1 }}
            onPress={async () => { tap(); setError(null); if (running) trackStore.pause(); else { const r = await trackStore.resume(); setError(problem(r)); } }}
          />
          <Button label={t.finish} icon="flag" style={{ flex: 1 }} onPress={() => { trackStore.stop(); router.push('/track/finish'); }} />
        </View>
        <Button label={sure ? t.discardSure : t.discard} variant={sure ? 'danger' : 'quiet'} onPress={discard} />
      </View>
    }>
      <Header />
      <View style={{ alignItems: 'center', gap: space[1] }}>
        <View style={styles.status}>
          <View style={[styles.dot, { backgroundColor: running ? color.success : color.textTertiary }]} />
          <Text variant="footnote" color="textSecondary" style={{ fontWeight: '700' }}>
            {running ? t.live : t.paused} · {copy.checkIn.types[track.type]}
          </Text>
        </View>
        <Text variant="hero" style={styles.big} accessibilityLabel={`${t.time}: ${formatElapsed(ms)}`}>{clock(ms)}</Text>
      </View>
      <InlineError message={error} />
      <View style={styles.stats}>
        <Stat label={t.distance} value={formatKm(distance)} unit={t.km} />
        <Stat label={t.pace} value={pace ?? '–'} unit={t.perKm} />
      </View>
      {running && !hasFix ? <Text variant="footnote" color="textSecondary" align="center" accessibilityLiveRegion="polite">{t.waiting}</Text> : null}
      <Text variant="footnote" color="textTertiary" align="center">{t.keepOpen}</Text>
    </Screen>
  );
}

function Stat({ label, value, unit }: { label: string; value: string; unit: string }) {
  const { color } = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: color.surface, borderColor: color.divider }]} accessible accessibilityLabel={`${label}: ${value} ${unit}`}>
      <Text variant="caption" color="textSecondary">{label}</Text>
      <Text variant="title1" style={{ fontVariant: ['tabular-nums'] }}>{value}</Text>
      <Text variant="caption" color="textTertiary">{unit}</Text>
    </View>
  );
}

/**
 * Keeps the screen on while tracking. Best effort: browsers may refuse a wake lock, and then expo-keep-awake's own
 * hook throws when it lets go of one it never got, so this one ignores both.
 */
function useScreenAwake() {
  useEffect(() => {
    const tag = 'talkoot-track';
    let held = false;
    let gone = false;
    const release = () => { deactivateKeepAwake(tag).catch(() => {}); };
    activateKeepAwakeAsync(tag).then(() => { held = true; if (gone) release(); }, () => {});
    return () => { gone = true; if (held) release(); };
  }, []);
}

/** "12:05" or "1:02:05". */
function clock(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', minHeight: minTouchTarget },
  status: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  dot: { width: 8, height: 8, borderRadius: 4 },
  big: { fontSize: 64, lineHeight: 72, fontVariant: ['tabular-nums'] },
  stats: { flexDirection: 'row', gap: space[3] },
  stat: { flex: 1, alignItems: 'center', gap: 2, padding: space[4], borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth },
  controls: { flexDirection: 'row', gap: space[3] },
});
