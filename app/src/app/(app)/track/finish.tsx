import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button, IconButton } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { RowGroup, SwitchRow } from '@/components/Section';
import { InlineError } from '@/components/Feedback';
import { BodyMap } from '@/components/BodyMap';
import { PointsBreakdownView } from '@/components/GameParts';
import { PandaSays } from '@/components/Mascot';
import { useApi } from '@/lib/auth';
import { closeModal, leaveModalsTo } from '@/lib/nav';
import { errorMessage } from '@/lib/errors';
import { success } from '@/lib/haptics';
import { draft } from '@/lib/checkInDraft';
import { useGameUi, usePrefs, writePrefs } from '@/lib/prefs';
import { activeMs, distanceOf, trackStore, useTrack } from '@/lib/trackStore';
import { useQuery } from '@/data/query';
import { defaultMuscles, pointsFor } from '@/data/game';
import { caloriesFor, formatKm, formatPace, parseWeight } from '@/data/effort';
import { formatElapsed } from '@/data/workout';
import { copy } from '@/copy/en';
import { radius, space, useTheme } from '@/theme';

const t = copy.track;

/** The end of a tracked walk, run or ride: what was measured, its points and (only for you) calories, then save. */
export default function TrackFinish() {
  const api = useApi();
  const track = useTrack();
  const ui = useGameUi();
  const [prefs] = usePrefs();
  const { color } = useTheme();
  const groups = useQuery(() => api.listGroups(), [api]);
  const [note, setNote] = useState('');
  const [weightText, setWeightText] = useState(prefs.weightKg ? String(prefs.weightKg) : '');
  const [shared, setShared] = useState(true);
  const [sharePublic, setSharePublic] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!track) return <Screen><Button label={copy.common.close} onPress={closeModal} /></Screen>;

  const ms = activeMs(track);
  const minutes = Math.max(1, Math.round(ms / 60_000));
  const distance = distanceOf(track);
  const distanceM = distance > 0 ? distance : null;
  const muscles = defaultMuscles(track.type);
  const points = pointsFor(minutes, muscles, track.type, distanceM);
  const weight = parseWeight(weightText);
  const kcal = caloriesFor(track.type, minutes, weight, distanceM);
  const pace = formatPace(distance, ms / 1000);
  const inPublic = (groups.data ?? []).some((g) => g.visibility === 'public');
  const minMinutes = Math.max(0, ...(groups.data ?? []).map((g) => g.season?.min_minutes ?? 0));

  const submit = async () => {
    setBusy(true); setError(null);
    try {
      const before = groups.data ?? (await api.listGroups());
      const outcome = await api.logActivity({
        clientKey: track.clientKey, type: track.type, startedAt: new Date(track.startedAt), durationMin: minutes, note,
        visibility: shared ? 'group' : 'private', photoUri: null, muscles, sharePublic: shared && sharePublic && inPublic, distanceM,
      });
      trackStore.clear();
      writePrefs({ lastActivity: track.type, lastDuration: minutes });
      success();
      draft.set({ outcome, before, photoUri: null, share: null });
      leaveModalsTo('/check-in-done');
    } catch (e) {
      setError(errorMessage(e));
    } finally { setBusy(false); }
  };

  return (
    <Screen edges={['bottom']} gap={space[5]} footer={<>
      <Button label={busy ? t.saving : t.save} icon="check" onPress={submit} loading={busy} />
      <Button label={t.keepGoing} variant="quiet" onPress={() => { void trackStore.resume(); closeModal(); }} />
    </>}>
      <View style={styles.head}>
        <IconButton icon="arrow-left" label={t.keepGoing} tone="filled" onPress={closeModal} />
        <Text variant="title2" style={{ flex: 1 }} align="center">{copy.checkIn.types[track.type]}</Text>
        <View style={{ width: 44 }} />
      </View>
      <InlineError message={error} />
      <PandaSays mood={distanceM ? 'proud' : 'think'} text={distanceM ? t.summary : t.nothing} size={64} />

      <View style={[styles.summary, { backgroundColor: color.surface, borderColor: color.divider }]}>
        <View style={styles.row}>
          <Fact label={t.distance} value={`${formatKm(distance)} ${t.km}`} />
          <Fact label={t.time} value={formatElapsed(ms)} />
          <Fact label={t.pace} value={pace ? `${pace} ${t.perKm}` : '–'} />
        </View>
        <BodyMap selected={muscles} activity={track.type} size={110} />
      </View>
      {minMinutes > 0 && minutes < minMinutes ? <Text variant="footnote" color="textSecondary">{copy.checkIn.shortWarning(minMinutes)}</Text> : null}

      {ui.points && shared ? (
        <View style={{ gap: space[2] }}>
          <PointsBreakdownView points={points} compact />
          <Text variant="footnote" color="textSecondary">{t.effortHelp}</Text>
        </View>
      ) : null}

      <View style={[styles.summary, { backgroundColor: color.surface, borderColor: color.divider, alignItems: 'stretch' }]}>
        <View style={styles.kcal}>
          <Text variant="headline">{t.calories}</Text>
          <Text variant="title2" style={{ fontVariant: ['tabular-nums'] }}>{kcal !== null ? t.caloriesValue(kcal) : '–'}</Text>
        </View>
        <Text variant="footnote" color="textSecondary">{t.caloriesHelp}</Text>
        <TextField
          label={t.weight} placeholder={t.weightPlaceholder} value={weightText} keyboardType="decimal-pad" maxLength={5}
          onChangeText={(v) => { setWeightText(v); const w = parseWeight(v); if (w) writePrefs({ weightKg: w }); }}
          error={weightText && !weight ? t.weightInvalid : undefined} helper={t.weightHelp}
        />
      </View>

      <TextField label={copy.checkIn.note} placeholder={copy.checkIn.notePlaceholder} value={note} onChangeText={setNote} maxLength={280} multiline style={{ minHeight: 88, textAlignVertical: 'top' }} />
      <RowGroup>
        <SwitchRow title={copy.checkIn.visibility} subtitle={copy.checkIn.visibilityHelp} value={shared} onValueChange={setShared} />
        {shared && inPublic ? <SwitchRow title={copy.checkIn.sharePublic} subtitle={copy.checkIn.sharePublicHelp} value={sharePublic} onValueChange={setSharePublic} /> : null}
      </RowGroup>
    </Screen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text variant="caption" color="textSecondary">{label}</Text>
      <Text variant="headline" style={{ fontVariant: ['tabular-nums'] }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  summary: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, padding: space[4], gap: space[3], alignItems: 'center' },
  row: { flexDirection: 'row', alignSelf: 'stretch' },
  kcal: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
});
