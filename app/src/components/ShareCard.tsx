import { useId, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent, type TextStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import * as Clipboard from 'expo-clipboard';
import { Text } from './Text';
import { Button } from './Button';
import { ActivityIcon, Icon, type IconName } from './Icon';
import { LogoMark } from './Logo';
import { BodyMap, type BodyPalette } from './BodyMap';
import { Panda, useMascot } from './Panda';
import { Loading, useToast } from './Feedback';
import { useApi } from '@/lib/auth';
import { useQuery } from '@/data/query';
import { useReducedMotion } from '@/lib/motion';
import { useGameUi } from '@/lib/prefs';
import { tap } from '@/lib/haptics';
import { shortDate } from '@/lib/format';
import { checkInNumber, formatDuration, formatKg, has, shareText, statsFromItem, type ShareLabels, type ShareStats } from '@/lib/share';
import { canSaveImage, canShareImage, saveCardImage, saveIsDownload, shareCardImage } from '@/lib/shareImage';
import { copy } from '@/copy/en';
import { layout, minTouchTarget, radius, space, typeStyle, useTheme } from '@/theme';

const t = copy.share;
type CardNode = ComponentRef<typeof View>;

/** Labels for the plain-text summary. */
export const shareLabels: ShareLabels = {
  activity: (a) => copy.checkIn.types[a],
  muscle: (m) => copy.game.muscle[m],
  trained: t.text.trained,
  points: t.text.points,
  volume: t.stats.volume,
  records: t.text.records,
  nth: t.text.nth,
  signature: t.text.signature,
};

// ---------------------------------------------------------------- looks

type LookId = 'photo' | 'plain' | 'weave' | 'panu';

/**
 * Card backgrounds. Fixed colours (not the light/dark theme) so the image looks the same wherever it goes.
 * Every ink was checked against both gradient stops for at least 4.5:1 (soft ink: 3:1 at large/bold sizes).
 */
type Look = { from: string; to: string; ink: string; soft: string };
const BACKGROUNDS = {
  teal: { from: '#1E6B73', to: '#124A50', ink: '#FFFFFF', soft: 'rgba(255,255,255,0.82)' },
  amber: { from: '#F6C66E', to: '#E8A33D', ink: '#14202B', soft: 'rgba(20,32,43,0.78)' },
  dusk: { from: '#5B4FA8', to: '#2D5C9E', ink: '#FFFFFF', soft: 'rgba(255,255,255,0.84)' },
  paper: { from: '#F6F4EF', to: '#F6F4EF', ink: '#14202B', soft: 'rgba(20,32,43,0.74)' },
  night: { from: '#0E1620', to: '#16212D', ink: '#EEF1F4', soft: 'rgba(238,241,244,0.8)' },
} satisfies Record<keyof typeof t.backgrounds, Look>;
type BackgroundId = keyof typeof BACKGROUNDS;
const BACKGROUND_IDS = Object.keys(BACKGROUNDS) as BackgroundId[];

const WEAVE: Look = { from: '#F6F4EF', to: '#EDEAE3', ink: '#14202B', soft: 'rgba(20,32,43,0.74)' };
const PANU: Look = { from: '#FBEBD0', to: '#F4D39A', ink: '#14202B', soft: 'rgba(20,32,43,0.76)' };
const PHOTO: Look = { from: '#000000', to: '#000000', ink: '#FFFFFF', soft: 'rgba(255,255,255,0.86)' };
/** Thread colours for the weave look (the member palette, light). */
const THREADS = ['#1E6B73', '#E8A33D', '#B5562E', '#5B4FA8', '#2E7543'];
const WARPS = [30, 80, 130, 180];

const bodyPalette = (look: Look): BodyPalette => ({
  on: look.ink, onInk: look.from, off: withAlpha(look.ink, 0.2), line: withAlpha(look.ink, 0.35), ink: look.soft,
});

function withAlpha(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// ---------------------------------------------------------------- loading a check-in

/**
 * The share panel for one of your own check-ins: loads it, works out which check-in number it is, and drops
 * effort points in calm mode. `extra` lets a workout log add volume, records or a title. Others' check-ins: nothing.
 */
export function CheckInShare({ activityId, onDone, extra, fallback = null }: { activityId: string; onDone?: () => void; extra?: Partial<ShareStats>; fallback?: ReactNode }) {
  const api = useApi();
  const ui = useGameUi();
  const q = useQuery(async () => {
    const [found, mine, recent] = await Promise.all([api.getActivity(activityId), api.myStats(), api.feed({ userId: api.userId, limit: 60 })]);
    return { item: found?.item ?? null, total: mine.checkInsTotal, recent };
  }, [api, activityId]);
  if (q.loading) return <View style={styles.loading}><Loading /></View>;
  const item = q.data?.item;
  if (!item || item.user_id !== api.userId) return <>{fallback}</>;
  const nth = checkInNumber(q.data!.total, item.id, item.started_at, q.data!.recent);
  return <SharePanel stats={statsFromItem(item, { showPoints: ui.points }, extra)} nth={nth} onDone={onDone} />;
}

// ---------------------------------------------------------------- panel

type Props = {
  stats: ShareStats;
  /** Where this check-in sits in the person's history (1 = first). Null shows the date instead. */
  nth: number | null;
  /** Shows a Done button under the actions. */
  onDone?: () => void;
};

/**
 * A swipeable set of share cards for one session, after the finish screens of popular workout apps but in
 * Talkoot's voice: sharing is optional, never prompted again, and nothing leaves the phone unless the person taps
 * Share, Save or Copy. Looks: the check-in photo (when there is one), a colour card (tap to change the colour), a
 * weave card, and Panu (unless Panu is hidden).
 */
export function SharePanel({ stats, nth, onDone }: Props) {
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const mascot = useMascot();
  const ui = useGameUi();
  const toast = useToast();
  const cardW = Math.round(Math.min(width - layout.screenMargin * 2, 340));
  const cardH = Math.round(cardW * 1.25);

  const looks: LookId[] = [...(stats.photo ? ['photo' as const] : []), 'plain', 'weave', ...(mascot ? ['panu' as const] : [])];
  const [page, setPage] = useState(0);
  const [bg, setBg] = useState(0);
  const [busy, setBusy] = useState<null | 'share' | 'save'>(null);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const cards = useRef<(CardNode | null)[]>([]);
  const current = Math.min(page, looks.length - 1);
  const background = BACKGROUND_IDS[bg % BACKGROUND_IDS.length]!;
  const text = shareText(stats, nth, shareLabels);
  const summary = text.replace(/\n/g, '. ');

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setPage(Math.max(0, Math.round(e.nativeEvent.contentOffset.x / cardW)));
  };
  const goTo = (i: number) => {
    setPage(i);
    scroller.current?.scrollTo({ x: i * cardW, animated: !reduced });
  };
  const nextBackground = () => { tap(); setBg((b) => (b + 1) % BACKGROUND_IDS.length); };

  const run = async (kind: 'share' | 'save') => {
    const view = cards.current[current];
    if (!view || busy) return;
    setBusy(kind);
    try {
      if (kind === 'share') await shareCardImage(view, text, t.imageTitle);
      else {
        const r = await saveCardImage(view);
        toast(r === 'denied' ? { message: t.saveDenied, icon: 'lock' } : { message: r === 'saved' ? t.saved : t.downloaded, icon: 'check' });
      }
    } catch {
      toast({ message: t.failed, icon: 'alert-circle' });
    } finally { setBusy(null); }
  };
  const copyText = async () => {
    try { await Clipboard.setStringAsync(text); toast({ message: t.copied, icon: 'check' }); } catch { toast({ message: t.failed, icon: 'alert-circle' }); }
  };

  const lookName = (l: LookId) => t.looks[l];
  const card = (l: LookId, i: number) => {
    const label = `${t.look(lookName(l), i + 1, looks.length)}. ${summary}`;
    const ref = (v: CardNode | null) => { cards.current[i] = v; };
    const frame = { width: cardW, height: cardH };
    if (l === 'plain') {
      return (
        <Pressable
          key={l} onPress={nextBackground} accessibilityRole="button" accessibilityLabel={`${label}. ${t.changeBackgroundA11y(t.backgrounds[background])}`}
          style={({ pressed }) => [frame, pressed && !reduced && { transform: [{ scale: 0.985 }] }]}
        >
          <PlainCard ref={ref} stats={stats} look={BACKGROUNDS[background]} {...frame} />
        </Pressable>
      );
    }
    return (
      <View key={l} style={frame} accessible accessibilityRole="image" accessibilityLabel={label}>
        {l === 'photo' ? <PhotoCard ref={ref} stats={stats} {...frame} /> : null}
        {l === 'weave' ? <WeaveCard ref={ref} stats={stats} {...frame} /> : null}
        {l === 'panu' ? <PanuCard ref={ref} stats={stats} celebrate={ui.celebrations} {...frame} /> : null}
      </View>
    );
  };

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <Text variant="title2" align="center">{t.title}</Text>
        <Text color="textSecondary" align="center">{nth ? t.nth(nth) : t.from(shortDate(stats.startedAt))}</Text>
      </View>

      <View style={{ width: cardW, height: cardH }}>
        <ScrollView
          ref={scroller} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onScroll={onScroll} scrollEventThrottle={32}
          decelerationRate="fast" style={{ width: cardW, height: cardH }} accessibilityLabel={t.title}
        >
          {looks.map(card)}
        </ScrollView>
      </View>

      <View style={styles.dots} accessibilityRole="tablist">
        {looks.map((l, i) => {
          const on = i === current;
          return (
            <Pressable
              key={l} onPress={() => goTo(i)} accessibilityRole="tab" accessibilityState={{ selected: on }}
              accessibilityLabel={t.showLook(lookName(l), i + 1, looks.length)} style={styles.dotHit}
            >
              <DotMark on={on} />
            </Pressable>
          );
        })}
      </View>

      {looks[current] === 'plain' ? (
        <Pressable onPress={nextBackground} accessibilityRole="button" accessibilityLabel={t.changeBackgroundA11y(t.backgrounds[background])} style={styles.hint}>
          <Icon name="refresh-cw" size={16} color="textSecondary" />
          <Text variant="footnote" color="textSecondary">{t.changeBackground}</Text>
        </Pressable>
      ) : <View style={styles.hint} />}

      <View style={styles.actions} accessibilityRole="toolbar" accessibilityLabel={t.actions}>
        {canShareImage ? <RoundAction icon="share" label={t.share} hint={t.shareHint} busy={busy === 'share'} disabled={!!busy} onPress={() => run('share')} primary /> : null}
        {canSaveImage ? <RoundAction icon="download" label={saveIsDownload ? t.saveWeb : t.save} hint={t.saveHint} busy={busy === 'save'} disabled={!!busy} onPress={() => run('save')} /> : null}
        <RoundAction icon="copy" label={t.copy} hint={t.copyHint} disabled={!!busy} onPress={copyText} />
      </View>
      <Text variant="footnote" color="textSecondary" align="center">{t.optional}</Text>
      {onDone ? <Button label={t.done} onPress={onDone} style={{ alignSelf: 'stretch' }} /> : null}
    </View>
  );
}

function DotMark({ on }: { on: boolean }) {
  const { color } = useTheme();
  return <View style={[styles.dot, { backgroundColor: on ? color.accent : color.borderStrong, width: on ? 22 : 8, opacity: on ? 1 : 0.55 }]} />;
}

function RoundAction({ icon, label, hint, onPress, busy, disabled, primary }: { icon: IconName; label: string; hint: string; onPress: () => void; busy?: boolean; disabled?: boolean; primary?: boolean }) {
  const { color } = useTheme();
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint} accessibilityState={{ disabled: !!disabled, busy: !!busy }}
      disabled={disabled} onPress={() => { tap(); onPress(); }} style={({ pressed }) => [styles.action, pressed && { opacity: 0.7 }, disabled && !busy && { opacity: 0.5 }]}
    >
      <View style={[styles.actionCircle, primary
        ? { backgroundColor: color.accent, borderBottomColor: color.accentShade }
        : { backgroundColor: color.surface, borderColor: color.borderStrong, borderWidth: 1.5, borderBottomColor: color.borderStrong }]}>
        {busy ? <ActivityIndicator color={primary ? color.onAccent : color.accent} /> : <Icon name={icon} size={22} color={primary ? 'onAccent' : 'accent'} />}
      </View>
      <Text variant="caption" color="textSecondary" align="center" numberOfLines={2}>{label}</Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------- cards

type CardProps = { stats: ShareStats; width: number; height: number; ref: (v: CardNode | null) => void };

/** Text on a card: fixed colours, and capped scaling so the card keeps its layout (the image is the same for everyone). */
function Ink({ children, variant = 'body', color, style, lines }: { children: ReactNode; variant?: Parameters<typeof typeStyle>[0]; color: string; style?: TextStyle; lines?: number }) {
  return <Text variant={variant} style={[{ color }, style]} maxFontSizeMultiplier={1.2} numberOfLines={lines}>{children}</Text>;
}

/** The card's outer frame: the node that becomes the image. */
function Frame({ width, height, look, children, ref, padded = true }: { width: number; height: number; look: Look; children: ReactNode; ref: (v: CardNode | null) => void; padded?: boolean }) {
  const id = `g${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View ref={ref} collapsable={false} style={[styles.frame, { width, height, backgroundColor: look.to }, padded && styles.padded]}>
      {look.from !== look.to ? (
        <Svg style={StyleSheet.absoluteFill} width={width} height={height} aria-hidden>
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={look.from} />
              <Stop offset="1" stopColor={look.to} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={width} height={height} fill={`url(#${id})`} />
        </Svg>
      ) : null}
      {children}
    </View>
  );
}

/** Talkoot wordmark and the person's name: the card's signature line. */
function Signature({ look, name }: { look: Look; name: string }) {
  return (
    <View style={styles.signature}>
      <View style={styles.wordmark}>
        <LogoMark size={22} />
        <Ink variant="headline" color={look.ink} style={styles.wordmarkText}>{copy.appName}</Ink>
      </View>
      <Ink variant="footnote" color={look.soft} lines={1} style={{ flexShrink: 1, fontWeight: '600' }}>{name}</Ink>
    </View>
  );
}

type Stat = { key: string; label: string; value: string };
function statList(s: ShareStats, withActivity: boolean): Stat[] {
  const all: (Stat | null)[] = [
    s.durationMin ? { key: 'time', label: t.stats.time, value: formatDuration(s.durationMin) } : null,
    withActivity ? { key: 'activity', label: t.stats.activity, value: copy.checkIn.types[s.activityType] } : null,
    has(s.volumeKg) ? { key: 'volume', label: t.stats.volume, value: formatKg(s.volumeKg) } : null,
    has(s.records) ? { key: 'records', label: t.stats.records, value: String(s.records) } : null,
    has(s.points) ? { key: 'points', label: t.stats.points, value: t.pointsValue(s.points) } : null,
  ];
  return all.filter((x): x is Stat => !!x);
}

function Stats({ items, look, align = 'left', big }: { items: Stat[]; look: Look; align?: 'left' | 'center'; big?: boolean }) {
  if (!items.length) return null;
  const basis = items.length > 3 ? '50%' : `${100 / items.length}%`;
  return (
    <View style={[styles.stats, align === 'center' && { justifyContent: 'center' }]}>
      {items.map((s) => (
        <View key={s.key} style={{ flexBasis: basis as `${number}%`, alignItems: align === 'center' ? 'center' : 'flex-start', paddingRight: space[2] }}>
          <Ink variant="caption" color={look.soft}>{s.label}</Ink>
          <View style={styles.statValue}>
            <Ink variant={big ? 'title2' : 'headline'} color={look.ink} lines={1} style={{ fontVariant: ['tabular-nums'], fontWeight: '700' }}>{s.value}</Ink>
            {s.key === 'records' ? <Icon name="award" size={16} color={look.ink} /> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const titleOf = (s: ShareStats) => s.title?.trim() || copy.checkIn.types[s.activityType];

/** The check-in photo with the numbers laid over it on dark scrims, so white text stays readable on any photo. */
function PhotoCard({ stats, width, height, ref }: CardProps) {
  const id = `s${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Frame ref={ref} width={width} height={height} look={PHOTO} padded={false}>
      {stats.photo ? <Image source={stats.photo} style={StyleSheet.absoluteFill} resizeMode="cover" aria-hidden /> : null}
      <Svg style={StyleSheet.absoluteFill} width={width} height={height} aria-hidden>
        <Defs>
          <LinearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#000" stopOpacity={0.72} />
            <Stop offset="1" stopColor="#000" stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#000" stopOpacity={0} />
            <Stop offset="1" stopColor="#000" stopOpacity={0.78} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height * 0.36} fill={`url(#${id}t)`} />
        <Rect x={0} y={height * 0.58} width={width} height={height * 0.42} fill={`url(#${id}b)`} />
      </Svg>
      <View style={[styles.padded, { flex: 1, justifyContent: 'space-between' }]}>
        <Stats items={statList(stats, true)} look={PHOTO} align="center" />
        <View style={{ gap: space[2] }}>
          {stats.muscles.length ? <Ink variant="footnote" color={PHOTO.soft} lines={2} style={{ fontWeight: '600' }}>{stats.muscles.map((m) => copy.game.muscle[m]).join(' · ')}</Ink> : null}
          <Signature look={PHOTO} name={stats.name} />
        </View>
      </View>
    </Frame>
  );
}

/** A colour card: the activity, the numbers and the body map. Tap to change the colour. */
function PlainCard({ stats, look, width, height, ref }: CardProps & { look: Look }) {
  const bodySize = Math.round(height * 0.3);
  return (
    <Frame ref={ref} width={width} height={height} look={look}>
      <View style={styles.cardTop}>
        <View style={[styles.glyph, { backgroundColor: withAlpha(look.ink, 0.14) }]}><ActivityIcon type={stats.activityType} size={26} color={look.ink} /></View>
        <Ink variant="footnote" color={look.soft} style={{ fontWeight: '600' }}>{shortDate(stats.startedAt)}</Ink>
      </View>
      <View style={{ gap: space[1] }}>
        <Ink variant="hero" color={look.ink} lines={2}>{titleOf(stats)}</Ink>
      </View>
      <Stats items={statList(stats, !!stats.title)} look={look} />
      <View style={styles.body}>
        {stats.muscles.length
          ? <BodyMap selected={stats.muscles} activity={stats.activityType} size={bodySize} palette={bodyPalette(look)} />
          : <ActivityIcon type={stats.activityType} size={bodySize} color={withAlpha(look.ink, 0.16)} />}
      </View>
      <Signature look={look} name={stats.name} />
    </Frame>
  );
}

/** Talkoot's weave: threads crossing a warp, the season-weave idea, with one big number. */
function WeaveCard({ stats, width, height, ref }: CardProps) {
  const look = WEAVE;
  const [hero, ...rest] = statList(stats, false);
  const bandH = Math.round(height * 0.2);
  const rowH = bandH / THREADS.length;
  return (
    <Frame ref={ref} width={width} height={height} look={look}>
      {/* In a View: on web a bare <svg> would paint under the absolutely positioned background. */}
      <View>
      <Svg width={width - space[5] * 2} height={bandH} viewBox={`0 0 200 ${bandH}`} preserveAspectRatio="none" aria-hidden>
        {THREADS.map((c, i) => <Rect key={c} x={0} y={i * rowH + 2} width={200} height={rowH - 4} rx={(rowH - 4) / 2} fill={c} />)}
        {WARPS.map((x) => <Rect key={x} x={x - 4} y={0} width={8} height={bandH} rx={4} fill={look.ink} />)}
        {/* Each thread goes over every other warp: redraw it on top there. */}
        {WARPS.map((x, j) => THREADS.map((c, i) => ((i + j) % 2 ? null : (
          <Rect key={`${x}-${i}`} x={x - 7} y={i * rowH + 2} width={14} height={rowH - 4} fill={c} />
        ))))}
      </Svg>
      </View>
      <View style={styles.cardTop}>
        <Ink variant="eyebrow" color={look.soft}>{copy.checkIn.types[stats.activityType]}</Ink>
        <Ink variant="footnote" color={look.soft} style={{ fontWeight: '600' }}>{shortDate(stats.startedAt)}</Ink>
      </View>
      {hero ? (
        <View>
          <Ink variant="caption" color={look.soft}>{hero.label}</Ink>
          <Ink variant="display" color={look.ink} lines={1}>{hero.value}</Ink>
        </View>
      ) : <Ink variant="display" color={look.ink} lines={1}>{titleOf(stats)}</Ink>}
      <Stats items={rest} look={look} />
      {stats.muscles.length ? (
        <View style={styles.chips}>
          {stats.muscles.map((m) => (
            <View key={m} style={[styles.chip, { backgroundColor: withAlpha(look.ink, 0.08) }]}>
              <Ink variant="caption" color={look.ink}>{copy.game.muscle[m]}</Ink>
            </View>
          ))}
        </View>
      ) : null}
      <View style={{ flex: 1 }} />
      <Signature look={look} name={stats.name} />
    </Frame>
  );
}

/** Panu cheering you on (proud instead of the big cheer when celebrations are off). */
function PanuCard({ stats, celebrate, width, height, ref }: CardProps & { celebrate: boolean }) {
  const look = PANU;
  return (
    <Frame ref={ref} width={width} height={height} look={look}>
      <View style={styles.cardTop}>
        <Ink variant="title2" color={look.ink} lines={1} style={{ flexShrink: 1 }}>{titleOf(stats)}</Ink>
        <Ink variant="footnote" color={look.soft} style={{ fontWeight: '600' }}>{shortDate(stats.startedAt)}</Ink>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Panda mood={celebrate ? 'cheer' : 'proud'} size={Math.round(width * 0.44)} interactive={false} />
      </View>
      <Stats items={statList(stats, false)} look={look} align="center" />
      <Signature look={look} name={stats.name} />
    </Frame>
  );
}

const styles = StyleSheet.create({
  loading: { minHeight: 240, alignSelf: 'stretch', justifyContent: 'center' },
  panel: { alignItems: 'center', gap: space[3], alignSelf: 'stretch' },
  header: { gap: space[1], alignItems: 'center' },
  frame: { borderRadius: radius.xl, overflow: 'hidden', justifyContent: 'space-between' },
  padded: { padding: space[5], gap: space[3] },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[2] },
  glyph: { width: 44, height: 44, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space[2] },
  statValue: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[1] },
  chip: { paddingHorizontal: space[2], paddingVertical: 3, borderRadius: radius.full },
  signature: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[3] },
  wordmark: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  wordmarkText: { ...typeStyle('title2'), fontSize: 18, lineHeight: 22 },
  dots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  dotHit: { minWidth: minTouchTarget, minHeight: minTouchTarget, alignItems: 'center', justifyContent: 'center' },
  dot: { height: 8, borderRadius: 4 },
  hint: { flexDirection: 'row', alignItems: 'center', gap: space[2], minHeight: minTouchTarget, marginTop: -space[3] },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: space[5], alignSelf: 'stretch' },
  action: { alignItems: 'center', gap: space[1], width: 76, minHeight: minTouchTarget },
  actionCircle: { width: 56, height: 56, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4 },
});
