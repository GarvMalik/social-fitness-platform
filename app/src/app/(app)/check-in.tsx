import { useEffect, useState } from 'react';
import { closeModal } from '@/lib/nav';
import { Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import * as Crypto from 'expo-crypto';
import * as ImagePicker from 'expo-image-picker';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button, IconButton } from '@/components/Button';
import { ActivityIcon, ACTIVITY_TYPES, Icon } from '@/components/Icon';
import { Chip } from '@/components/Controls';
import { TextField } from '@/components/TextField';
import { RowGroup, Section, SwitchRow } from '@/components/Section';
import { InlineError } from '@/components/Feedback';
import { useApi } from '@/lib/auth';
import { useQuery } from '@/data/query';
import { draft, useDraft } from '@/lib/checkInDraft';
import { preparePhoto } from '@/lib/photo';
import { readPrefs, useGameUi, writePrefs } from '@/lib/prefs';
import { BodyMap } from '@/components/BodyMap';
import { PandaSays } from '@/components/Mascot';
import type { PandaMood } from '@/components/Panda';
import { PointsBreakdownView } from '@/components/GameParts';
import { StartWorkoutCard } from '@/components/WorkoutParts';
import { workoutStore } from '@/lib/workoutStore';
import { defaultMuscles, pointsFor, type Muscle } from '@/data/game';
import { isTrackable } from '@/data/effort';
import { StartTrackCard } from '@/components/TrackParts';
import { errorMessage } from '@/lib/errors';
import { success, tap } from '@/lib/haptics';
import type { ActivityType } from '@/data/types';
import { copy } from '@/copy/en';
import { minTouchTarget, radius, space, useTheme } from '@/theme';

const t = copy.checkIn;
const DURATIONS = [15, 20, 30, 45, 60, 90];
const SLOTS = [{ label: 'Morning', hour: 8 }, { label: 'Midday', hour: 12 }, { label: 'Afternoon', hour: 16 }, { label: 'Evening', hour: 19 }];
type When = 'now' | 'today' | 'yesterday';

/** Check in: one tap for the usual (last activity and length are remembered), everything else optional. */
/** Panu acts out the activity you pick. */
const ACTIVITY_MOOD: Record<ActivityType, PandaMood> = {
  gym: 'lift', run: 'run', walk: 'run', cycle: 'run', sport: 'run', swim: 'happy', yoga: 'zen', climb: 'cheer', other: 'happy',
};

export default function CheckIn() {
  const api = useApi();
  const { color } = useTheme();
  const [prefs] = useState(readPrefs);
  const groups = useQuery(() => api.listGroups(), [api]);
  const { photoUri } = useDraft();
  const [type, setType] = useState<ActivityType>((prefs.lastActivity as ActivityType) ?? 'gym');
  const [when, setWhen] = useState<When>('now');
  const [slot, setSlot] = useState<number | null>(null);
  const [duration, setDuration] = useState<number | null>(prefs.lastDuration ?? 45);
  const [note, setNote] = useState('');
  const [shared, setShared] = useState(true);
  const [sharePublic, setSharePublic] = useState(false);
  // Body areas per activity type: the defaults until the person changes them (derived, so no effect needed).
  const [picked, setPicked] = useState<Partial<Record<ActivityType, Muscle[]>>>({});
  const ui = useGameUi();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientKey] = useState(() => Crypto.randomUUID());

  useEffect(() => { draft.set({ photoUri: null, outcome: null, before: null, share: null }); }, []);

  const hourNow = new Date().getHours();
  const slots = when === 'today' ? SLOTS.filter((s) => s.hour < hourNow) : SLOTS;
  const minMinutes = Math.max(0, ...(groups.data ?? []).map((g) => g.season?.min_minutes ?? 0));
  const inPublic = (groups.data ?? []).some((g) => g.visibility === 'public');
  // Walks, runs and rides train the same thing every time, so they skip the body picker.
  const autoBody = isTrackable(type);
  const muscles = autoBody ? defaultMuscles(type) : picked[type] ?? defaultMuscles(type);
  const toggleMuscle = (m: Muscle) => setPicked((p) => {
    const cur = p[type] ?? defaultMuscles(type);
    return { ...p, [type]: cur.includes(m) ? cur.filter((x) => x !== m) : [...cur, m] };
  });
  const points = pointsFor(duration, muscles, type);

  const startedAt = (): Date => {
    const d = new Date();
    if (when === 'now') return d;
    if (when === 'yesterday') d.setDate(d.getDate() - 1);
    const h = slots.find((s) => s.hour === slot)?.hour ?? (when === 'today' ? Math.max(0, hourNow - 2) : 18);
    d.setHours(h, 0, 0, 0);
    return d;
  };

  const pickFromLibrary = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1, exif: false, allowsEditing: Platform.OS !== 'web', aspect: [4, 5] });
    if (res.canceled || !res.assets[0]) return;
    const a = res.assets[0];
    try { draft.set({ photoUri: await preparePhoto(a.uri, a.width) }); } catch { draft.set({ photoUri: a.uri }); }
  };

  const submit = async () => {
    setBusy(true); setError(null);
    try {
      const before = groups.data ?? (await api.listGroups());
      const outcome = await api.logActivity({ clientKey, type, startedAt: startedAt(), durationMin: duration, note, visibility: shared ? 'group' : 'private', photoUri, muscles, sharePublic: shared && sharePublic && inPublic });
      writePrefs({ lastActivity: type, lastDuration: duration });
      success();
      draft.set({ outcome, before, photoUri: null });
      router.replace('/check-in-done');
    } catch (e) {
      setError(errorMessage(e));
    } finally { setBusy(false); }
  };

  return (
    <Screen edges={['top', 'bottom']} gap={space[5]} footer={
      <Button label={busy ? t.sending : t.submit} icon="check" onPress={submit} loading={busy} />
    }>
      <View style={styles.header}>
        <IconButton icon="x" label={copy.common.close} onPress={closeModal} tone="filled" />
        <Text variant="title2" style={{ flex: 1 }} align="center">{t.title}</Text>
        <View style={{ width: minTouchTarget }} />
      </View>
      <InlineError message={error} />
      <PandaSays mood={ACTIVITY_MOOD[type]} text={copy.panu.checkIn[type]} size={72} />

      <Section eyebrow={t.what}>
        <View accessibilityRole="radiogroup" accessibilityLabel={t.what} style={styles.grid}>
          {ACTIVITY_TYPES.map((a) => {
            const on = a === type;
            return (
              <Pressable key={a} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={t.types[a]}
                onPress={() => { tap(); setType(a); }}
                style={[styles.type, { backgroundColor: on ? color.accentSubtle : color.surface, borderColor: on ? color.accent : color.divider, borderBottomWidth: on ? 4 : 2 }]}>
                <ActivityIcon type={a} size={28} color={on ? 'accent' : 'textSecondary'} />
                <Text variant="footnote" color={on ? 'text' : 'textSecondary'} style={{ fontWeight: on ? '700' : '500' }}>{t.types[a]}</Text>
              </Pressable>
            );
          })}
        </View>
      </Section>

      {/* Gym: log the session set by set instead; finishing the workout checks you in. */}
      {type === 'gym' ? <StartWorkoutCard onStart={() => { workoutStore.start(api.userId); router.replace('/workout'); }} /> : null}
      {/* Walk, run, ride: track it live with GPS, or log a time below if you already went. */}
      {autoBody ? <StartTrackCard type={type} onStart={() => router.replace({ pathname: '/track', params: { type } })} /> : null}

      <Section eyebrow={t.photo}>
        {photoUri ? (
          <View style={styles.photoWrap}>
            <Image source={{ uri: photoUri }} style={styles.photo} resizeMode="cover" accessibilityLabel="Selected photo" />
            <View style={styles.photoActions}>
              <IconButton icon="refresh-cw" label={t.takePhoto} tone="onPhoto" onPress={() => router.push('/camera')} />
              <IconButton icon="trash-2" label={t.removePhoto} tone="onPhoto" onPress={() => draft.set({ photoUri: null })} />
            </View>
          </View>
        ) : (
          <View style={[styles.photoEmpty, { borderColor: color.borderStrong }]}>
            <Pressable accessibilityRole="button" accessibilityLabel={t.takePhoto} onPress={() => { tap(); router.push('/camera'); }} style={({ pressed }) => [styles.photoBtn, pressed && { opacity: 0.7 }]}>
              <View style={[styles.photoIcon, { backgroundColor: color.accent }]}><Icon name="camera" size={24} color="onAccent" /></View>
              <Text variant="callout" style={{ fontWeight: '700' }}>{t.takePhoto}</Text>
            </Pressable>
            <View style={[styles.divider, { backgroundColor: color.divider }]} />
            <Pressable accessibilityRole="button" accessibilityLabel={t.pickPhoto} onPress={() => { tap(); pickFromLibrary(); }} style={({ pressed }) => [styles.photoBtn, pressed && { opacity: 0.7 }]}>
              <View style={[styles.photoIcon, { backgroundColor: color.surfaceMuted }]}><Icon name="image" size={24} color="text" /></View>
              <Text variant="callout" style={{ fontWeight: '700' }}>{t.pickPhoto}</Text>
            </Pressable>
          </View>
        )}
      </Section>

      <Section eyebrow={t.when}>
        <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel={t.when}>
          {(['now', 'today', 'yesterday'] as When[]).map((w) => (
            <Chip key={w} label={w === 'now' ? t.now : w === 'today' ? t.earlier : t.yesterday} selected={when === w} onPress={() => { setWhen(w); setSlot(null); }} disabled={w === 'today' && hourNow < 9} />
          ))}
        </View>
        {when !== 'now' ? (
          <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Time of day">
            {slots.map((s) => <Chip key={s.hour} label={`${s.label} · ${String(s.hour).padStart(2, '0')}:00`} selected={slot === s.hour} onPress={() => setSlot(s.hour)} />)}
          </View>
        ) : null}
      </Section>

      <Section eyebrow={t.howLong}>
        <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel={t.howLong}>
          {DURATIONS.map((m) => <Chip key={m} label={t.minutes(m)} selected={duration === m} onPress={() => setDuration(m)} />)}
          <Chip label={t.skip} selected={duration === null} onPress={() => setDuration(null)} />
        </View>
        {duration !== null && minMinutes > 0 && duration < minMinutes ? <Text variant="footnote" color="textSecondary" accessibilityLiveRegion="polite">{t.shortWarning(minMinutes)}</Text> : null}
      </Section>

      {autoBody ? (
        <Section eyebrow={copy.game.body.title} hint={copy.track.autoBody}>
          <BodyMap selected={muscles} activity={type} size={120} />
        </Section>
      ) : (
        <Section eyebrow={copy.game.body.title} hint={copy.game.body.help}>
          <BodyMap selected={muscles} onToggle={toggleMuscle} />
        </Section>
      )}

      {ui.points && shared ? <PointsBreakdownView points={points} /> : null}

      <TextField label={t.note} placeholder={t.notePlaceholder} value={note} onChangeText={setNote} maxLength={280} multiline style={{ minHeight: 88, textAlignVertical: 'top' }} />

      <RowGroup>
        <SwitchRow title={t.visibility} subtitle={t.visibilityHelp} value={shared} onValueChange={setShared} />
        {shared && inPublic ? <SwitchRow title={t.sharePublic} subtitle={t.sharePublicHelp} value={sharePublic} onValueChange={setSharePublic} /> : null}
      </RowGroup>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  type: { width: '31.5%', flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: space[1], paddingVertical: space[3], borderRadius: radius.lg, borderWidth: 2, minHeight: 76 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  photoWrap: { borderRadius: radius.xl, overflow: 'hidden', aspectRatio: 4 / 5, width: '60%', alignSelf: 'center' },
  photo: { width: '100%', height: '100%' },
  photoActions: { position: 'absolute', top: space[2], right: space[2], gap: space[2] },
  photoEmpty: { flexDirection: 'row', borderWidth: 1.5, borderStyle: 'dashed', borderRadius: radius.xl, overflow: 'hidden' },
  photoBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[2], paddingVertical: space[5] },
  photoIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  divider: { width: StyleSheet.hairlineWidth },
});
