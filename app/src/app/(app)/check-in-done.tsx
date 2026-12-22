import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Icon, type IconName } from '@/components/Icon';
import { Card } from '@/components/Card';
import { Dots } from '@/components/GroupParts';
import { Loading } from '@/components/Feedback';
import { useApi } from '@/lib/auth';
import { useQuery, invalidate } from '@/data/query';
import { closeModal, leaveModalsTo } from '@/lib/nav';
import { draft } from '@/lib/checkInDraft';
import { useReducedMotion } from '@/lib/motion';
import { sessionsToGo } from '@/data/season';
import { useGameUi } from '@/lib/prefs';
import { BodyMap } from '@/components/BodyMap';
import { Panda, useMascot, type PandaMood } from '@/components/Panda';
import { Confetti } from '@/components/Mascot';
import { CheckInShare } from '@/components/ShareCard';
import type { GroupSummary } from '@/data/types';
import { copy } from '@/copy/en';
import { layout, radius, space, useTheme } from '@/theme';

const t = copy.done;

type Moment = 'full' | 'strong' | 'partDone' | 'comeback' | 'counted' | 'logged';

/**
 * After a check-in (after Duolingo's lesson-complete screen, but calmer): one big badge, one sentence, what it
 * meant for each group. Bigger moments (strong week, complete band) get a short burst of threads; routine
 * check-ins don't. Reduced motion swaps movement for a fade.
 */
export default function CheckInDone() {
  const api = useApi();
  const insets = useSafeAreaInsets();
  const { color } = useTheme();
  const [{ outcome, before, share }] = useState(() => draft.get());
  const after = useQuery(() => api.listGroups(), [api]);
  const ui = useGameUi();
  const mascot = useMascot();

  useEffect(() => { invalidate(); }, []);

  if (!outcome) {
    return <View style={[styles.root, { backgroundColor: color.bg, paddingTop: insets.top }]}><Button label={t.close} onPress={closeModal} /></View>;
  }
  if (after.loading) return <View style={[styles.root, { backgroundColor: color.bg }]}><Loading /></View>;

  const counted = outcome.results.filter((r) => r.result === 'counted');
  const find = (list: GroupSummary[] | null | undefined, gid: string) => list?.find((g) => g.id === gid);
  let moment: Moment = outcome.comeback ? 'comeback' : counted.length ? 'counted' : 'logged';
  for (const r of counted) {
    const b = find(before, r.group_id); const a = find(after.data, r.group_id);
    if (!a) continue;
    if (a.thisWeek?.full_week && !b?.thisWeek?.full_week) { moment = 'full'; break; }
    if (a.thisWeek?.strong && !b?.thisWeek?.strong) moment = 'strong';
    else if (moment !== 'strong' && a.myWeek?.met && !b?.myWeek?.met && !outcome.comeback) moment = 'partDone';
  }
  const big = (moment === 'full' || moment === 'strong') && ui.celebrations;
  const meta: Record<Moment, { icon: IconName; title: string; body: string }> = {
    full: { icon: 'award', title: t.fullNow, body: t.fullNowBody },
    strong: { icon: 'star', title: t.strongNow, body: t.strongNowBody },
    partDone: { icon: 'check', title: t.partDone, body: t.partDoneBody },
    comeback: { icon: 'sunrise', title: t.comeback, body: t.comebackBody },
    counted: { icon: 'check', title: t.counted, body: counted[0] ? t.countedFor(counted[0].group_name, counted[0].week) : '' },
    logged: { icon: 'bookmark', title: t.logged, body: outcome.results.length === 0 ? t.noSeason : t.loggedBody },
  };
  const m = meta[moment];
  const bg = big || moment === 'partDone' ? color.celebrateSubtle : moment === 'comeback' ? color.accentSubtle : color.bg;
  const noGoal = outcome.results.some((r) => r.result === 'no_commitment');

  return (
    <View style={[styles.root, { backgroundColor: bg, paddingTop: insets.top + space[6], paddingBottom: insets.bottom + space[4] }]}>
      <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {mascot
          ? <PandaMoment mood={MOOD[moment](ui.celebrations)} icon={m.icon} tone={big || moment === 'partDone' ? 'celebrate' : 'accent'} />
          : <Badge icon={m.icon} big={big} tone={big || moment === 'partDone' ? 'celebrate' : 'accent'} />}
        <View style={{ gap: space[2], alignItems: 'center' }} accessibilityLiveRegion="assertive">
          <Text variant="hero" align="center">{m.title}</Text>
          {m.body ? <Text color="textSecondary" align="center">{m.body}</Text> : null}
          {outcome.duplicate ? <Text variant="footnote" color="textSecondary" align="center">{t.duplicate}</Text> : null}
          {outcome.photoFailed ? <Text variant="footnote" color="textSecondary" align="center">{t.photoFailed}</Text> : null}
        </View>

        {counted.length > 0 && ui.points && !outcome.duplicate ? (
          <View style={[styles.pointsPill, { backgroundColor: color.surface, borderColor: color.celebrate }]}>
            <Icon name="zap" size={18} color="celebrateShade" />
            <Text variant="headline" style={{ fontVariant: ['tabular-nums'] }}>{copy.game.points.earned(outcome.points)}</Text>
          </View>
        ) : null}
        {outcome.muscles.length > 0 ? <BodyMap selected={outcome.muscles} size={120} /> : null}

        <View style={{ alignSelf: 'stretch', gap: space[2] }}>
          {outcome.results.map((r) => {
            const a = find(after.data, r.group_id);
            const mw = a?.myWeek;
            const mode = a?.season?.goal_mode ?? 'commitment';
            const goal = mw ? mw.commitment ?? (mode === 'commitment' ? null : 1) : null;
            const ok = r.result === 'counted';
            return (
              <Card key={r.season_id} style={{ gap: space[2] }}>
                <View style={styles.row}>
                  <View style={[styles.dot, { backgroundColor: ok ? color.success : color.surfaceMuted }]}>
                    <Icon name={ok ? 'check' : 'minus'} size={16} color={ok ? color.surface : 'textSecondary'} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="headline" numberOfLines={1}>{r.group_name}</Text>
                    <Text variant="footnote" color="textSecondary">{ok ? `${copy.week.title(r.week)} · ${copy.feed.counted}` : t.reasons[r.result]}</Text>
                  </View>
                  {ok && mw && goal ? <Dots done={mw.counted} total={goal} /> : null}
                </View>
                {ok && mw && !mw.met && goal ? <Text variant="footnote" color="textSecondary">{t.toGo(sessionsToGo(mw, mode))}</Text> : null}
              </Card>
            );
          })}
        </View>
        <CheckInShare activityId={outcome.activityId} extra={share ?? undefined} />
      </ScrollView>
      <View style={styles.footer}>
        {noGoal ? (
          <Button label={t.setGoal} icon="target" variant="secondary" onPress={() => {
            const gid = outcome.results.find((r) => r.result === 'no_commitment')!.group_id;
            router.replace({ pathname: '/group/[id]/commitment', params: { id: gid } });
          }} />
        ) : null}
        <Button label={t.close} variant={big || moment === 'partDone' ? 'celebrate' : 'primary'} onPress={() => { draft.reset(); closeModal(); }} />
        <Button label={t.view} variant="quiet" onPress={() => { draft.reset(); leaveModalsTo({ pathname: '/activity/[id]', params: { id: outcome.activityId } }); }} />
      </View>
      {mascot ? <Confetti run={big} /> : null}
    </View>
  );
}

/** Panu's reaction to the moment: a cheer for a strong week, a proud bounce for your part, a wave for a comeback. */
const MOOD: Record<Moment, (celebrate: boolean) => PandaMood> = {
  full: (c) => (c ? 'cheer' : 'happy'),
  strong: (c) => (c ? 'cheer' : 'happy'),
  partDone: (c) => (c ? 'proud' : 'happy'),
  comeback: () => 'wave',
  counted: () => 'happy',
  logged: () => 'idle',
};

/** Panu pops in, then the moment's badge lands on the corner like a sticker. */
function PandaMoment({ mood, icon, tone }: { mood: PandaMood; icon: IconName; tone: 'celebrate' | 'accent' }) {
  const { color } = useTheme();
  const reduced = useReducedMotion();
  const [enter] = useState(() => new Animated.Value(reduced ? 1 : 0));
  const [stick] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    if (reduced) return;
    const N = Platform.OS !== 'web';
    const a = Animated.sequence([
      Animated.spring(enter, { toValue: 1, friction: 5, tension: 90, useNativeDriver: N }),
      Animated.spring(stick, { toValue: 1, friction: 4, tension: 160, useNativeDriver: N }),
    ]);
    a.start();
    return () => a.stop();
  }, [reduced, enter, stick]);
  const face = tone === 'celebrate' ? color.celebrate : color.accent;
  const lip = tone === 'celebrate' ? color.celebrateShade : color.accentShade;
  return (
    <Animated.View style={{ opacity: enter, transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }, { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] }}>
      <Panda mood={mood} size={156} />
      <Animated.View aria-hidden style={[styles.sticker, { backgroundColor: face, borderBottomColor: lip, borderColor: color.bg, opacity: stick,
        transform: [{ scale: stick.interpolate({ inputRange: [0, 1], outputRange: [2.2, 1] }) }, { rotate: stick.interpolate({ inputRange: [0, 1], outputRange: ['-40deg', '-8deg'] }) }] }]}>
        <Icon name={icon} size={26} color={tone === 'celebrate' ? 'onCelebrate' : 'onAccent'} />
      </Animated.View>
    </Animated.View>
  );
}

function Badge({ icon, big, tone }: { icon: IconName; big: boolean; tone: 'celebrate' | 'accent' }) {
  const { color, memberColors } = useTheme();
  const reduced = useReducedMotion();
  const [scale] = useState(() => new Animated.Value(0.4));
  const [opacity] = useState(() => new Animated.Value(0));
  const [burst] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const native = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: native }),
      reduced ? Animated.timing(scale, { toValue: 1, duration: 0, useNativeDriver: native }) : Animated.spring(scale, { toValue: 1, friction: 5, tension: 120, useNativeDriver: native }),
      big && !reduced ? Animated.timing(burst, { toValue: 1, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: native }) : Animated.delay(0),
    ]).start();
  }, [big, reduced, scale, opacity, burst]);
  const face = tone === 'celebrate' ? color.celebrate : color.accent;
  const lip = tone === 'celebrate' ? color.celebrateShade : color.accentShade;
  return (
    <View style={styles.badgeWrap} aria-hidden>
      {big && !reduced ? Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        return (
          <Animated.View key={i} style={[styles.thread, {
            backgroundColor: memberColors[i % memberColors.length], transform: [
              { translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(angle) * 120] }) },
              { translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(angle) * 120] }) },
              { rotate: `${(angle * 180) / Math.PI}deg` },
            ], opacity: burst.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }) }]} />
        );
      }) : null}
      <Animated.View style={[styles.badge, { backgroundColor: face, borderBottomColor: lip, opacity, transform: [{ scale }] }]}>
        <Icon name={icon} size={56} color={tone === 'celebrate' ? 'onCelebrate' : 'onAccent'} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: layout.screenMargin, justifyContent: 'space-between' },
  content: { alignItems: 'center', gap: space[5], paddingBottom: space[4], width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  footer: { gap: space[2], width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  badgeWrap: { width: 160, height: 160, alignItems: 'center', justifyContent: 'center' },
  badge: { width: 128, height: 128, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 8 },
  thread: { position: 'absolute', width: 22, height: 7, borderRadius: 4 },
  sticker: { position: 'absolute', right: -6, bottom: 22, width: 56, height: 56, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderBottomWidth: 6 },
  pointsPill: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[4], paddingVertical: space[2], borderRadius: radius.full, borderWidth: 1.5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  dot: { width: 28, height: 28, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
});
