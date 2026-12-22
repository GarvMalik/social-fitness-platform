import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { closeModal } from '@/lib/nav';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { TextField } from '@/components/TextField';
import { Chip, Segmented, Stepper } from '@/components/Controls';
import { Section } from '@/components/Section';
import { InlineError } from '@/components/Feedback';
import { useApi } from '@/lib/auth';
import { invalidate, useQuery } from '@/data/query';
import { GoalModePicker } from '@/components/GameParts';
import { suggestedWeeklyPoints, type GoalMode } from '@/data/game';
import { addDays, formatDay, localDate, mondayOf } from '@/data/season';
import { errorMessage } from '@/lib/errors';
import { tap } from '@/lib/haptics';
import { copy } from '@/copy/en';
import { radius, space, useTheme } from '@/theme';

const t = copy.season;
const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Helsinki';

function defaultName() {
  const m = new Date().getMonth();
  return m <= 1 || m === 11 ? 'Winter season' : m <= 4 ? 'Spring season' : m <= 7 ? 'Summer season' : 'Autumn season';
}

export default function SeasonNew() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const api = useApi();
  const { color } = useTheme();
  const thisMonday = mondayOf(localDate(TZ));
  const nextMonday = addDays(thisMonday, 7);
  const [weeks, setWeeks] = useState(6);
  const [name, setName] = useState(defaultName());
  const [start, setStart] = useState<'this' | 'next'>(new Date().getDay() >= 1 && new Date().getDay() <= 3 ? 'this' : 'next');
  const [target, setTarget] = useState(4);
  const [threshold, setThreshold] = useState(75);
  const [minMinutes, setMinMinutes] = useState(20);
  const [mode, setMode] = useState<GoalMode>('points');
  const group = useQuery(() => api.getGroup(id), [api, id]);
  const suggested = suggestedWeeklyPoints(group.data?.members.length ?? 4);
  const [pointsEdit, setPointsEdit] = useState<number | null>(null);
  const weeklyPoints = pointsEdit ?? suggested;
  const [bodyTarget, setBodyTarget] = useState(7);
  const m = copy.game.modes;
  const goalSentence = mode === 'points' ? m.summary.points(weeklyPoints) : mode === 'body' ? m.summary.body(bodyTarget) : m.summary.commitment(threshold);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const summary = useMemo(() => t.summary(weeks, Math.min(target, weeks), goalSentence, minMinutes), [weeks, target, goalSentence, minMinutes]);

  const pickWeeks = (w: number) => { setWeeks(w); setTarget(Math.max(1, Math.round(w * 0.66))); };

  const submit = async () => {
    const n = name.trim();
    if (n.length < 1 || n.length > 60) return setError(copy.errors.seasonName);
    setBusy(true); setError(null);
    try {
      await api.startSeason({ groupId: id, name: n, timezone: TZ, startsOn: start === 'this' ? thisMonday : nextMonday, weeks, targetStrongWeeks: Math.min(target, weeks), minMinutes, thresholdPct: threshold, goalMode: mode, weeklyPoints, bodyTarget });
      invalidate();
      if (mode === 'commitment') router.replace({ pathname: '/group/[id]/commitment', params: { id, fresh: '1' } });
      else closeModal({ pathname: '/group/[id]', params: { id } });
    } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  };

  return (
    <Screen edges={['bottom']} footer={<Button label={t.start} icon="play" onPress={submit} loading={busy} />}>
      <View style={{ gap: space[2] }}>
        <Text variant="title1">{t.newTitle}</Text>
        <Text color="textSecondary">{t.newLead}</Text>
      </View>
      <InlineError message={error} />

      <Section eyebrow={m.title}>
        <GoalModePicker value={mode} onChange={setMode} />
        {mode === 'points' ? (
          <View style={{ gap: space[2] }}>
            <Text variant="footnote" color="textSecondary">{m.weeklyPointsHelp(suggested)}</Text>
            <Stepper label={m.weeklyPoints} value={weeklyPoints} min={10} max={1000} step={5} onChange={setPointsEdit} format={(v) => copy.game.points.week(v)} />
          </View>
        ) : null}
        {mode === 'body' ? (
          <View style={{ gap: space[2] }}>
            <Text variant="footnote" color="textSecondary">{m.bodyTarget}</Text>
            <Segmented label={m.bodyTarget} value={String(bodyTarget)} onChange={(v) => setBodyTarget(Number(v))} options={[6, 7, 8].map((n) => ({ value: String(n), label: m.bodyTargetOption(n) }))} />
          </View>
        ) : null}
      </Section>

      <Section eyebrow={t.template}>
        <View accessibilityRole="radiogroup" accessibilityLabel={t.template} style={{ gap: space[2] }}>
          {t.templates.map((tpl) => {
            const on = tpl.weeks === weeks;
            return (
              <Pressable key={tpl.weeks} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${tpl.title}. ${tpl.body}`}
                onPress={() => { tap(); pickWeeks(tpl.weeks); }}
                style={[styles.template, { borderColor: on ? color.accent : color.divider, backgroundColor: on ? color.accentSubtle : color.surface, borderBottomWidth: on ? 4 : 2 }]}>
                <View style={[styles.weeksBadge, { backgroundColor: on ? color.accent : color.surfaceMuted }]}>
                  <Text variant="title2" color={on ? 'onAccent' : 'text'}>{tpl.weeks}</Text>
                  <Text variant="caption" color={on ? 'onAccent' : 'textSecondary'}>wk</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="headline">{tpl.title}</Text>
                  <Text variant="footnote" color="textSecondary">{tpl.body}</Text>
                </View>
                {on ? <Icon name="check-circle" size="lg" color="accent" /> : null}
              </Pressable>
            );
          })}
        </View>
      </Section>

      <TextField label={t.name} value={name} onChangeText={setName} maxLength={60} />

      <Section eyebrow={t.starts}>
        <Segmented label={t.starts} value={start} onChange={setStart} options={[
          { value: 'this', label: t.startThis(formatDay(thisMonday)) },
          { value: 'next', label: t.startNext(formatDay(nextMonday)) },
        ]} />
        <Text variant="footnote" color="textSecondary">{t.startsOn(formatDay(start === 'this' ? thisMonday : nextMonday))}</Text>
      </Section>

      <Section eyebrow={t.target}>
        <Text variant="footnote" color="textSecondary">{t.targetHelp}</Text>
        <Stepper label={t.target} value={Math.min(target, weeks)} min={1} max={weeks} onChange={setTarget} format={(v) => `${t.strongWeeks(v)} of ${weeks}`} />
      </Section>

      <Section eyebrow={t.advanced}>
        {mode === 'commitment' ? (
          <>
            <Text variant="footnote" color="textSecondary">{t.threshold}</Text>
            <Segmented label={t.threshold} value={String(threshold)} onChange={(v) => setThreshold(Number(v))} options={[50, 75, 100].map((p) => ({ value: String(p), label: t.thresholdOption(p) }))} />
          </>
        ) : null}
        <Text variant="footnote" color="textSecondary">{t.minMinutes}</Text>
        <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel={t.minMinutes}>
          {[0, 15, 20, 30].map((m) => <Chip key={m} label={t.minutes(m)} selected={minMinutes === m} onPress={() => setMinMinutes(m)} />)}
        </View>
      </Section>

      <Card tone="muted">
        <View style={{ flexDirection: 'row', gap: space[3] }}>
          <Icon name="info" size="md" color="textSecondary" />
          <Text variant="callout" style={{ flex: 1 }} accessibilityLiveRegion="polite">{summary}</Text>
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  template: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], borderRadius: radius.lg, borderWidth: 2 },
  weeksBadge: { width: 56, height: 56, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
});
