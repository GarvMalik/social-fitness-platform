import { Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { MUSCLES, type Muscle } from '@/data/game';
import { space, useTheme } from '@/theme';
import { copy } from '@/copy/en';
import { Chip } from './Controls';
import { Text } from './Text';

/**
 * Front and back body figure. Three uses:
 *  - picking (check-in): pass `selected` and `onToggle`; areas on the figure are tappable and a chip row
 *    under it gives the same choice to screen readers and keyboards;
 *  - showing one session: pass `selected` only;
 *  - a heat map (your week, the group's week): pass `heat` (times trained per area).
 * Cardio has no place on a figure, so it is a heart beside it.
 */
type Props = {
  selected?: readonly Muscle[];
  heat?: Partial<Record<Muscle, number>>;
  onToggle?: (m: Muscle) => void;
  size?: number;
  showChips?: boolean;
  /** Fixed colours instead of the theme's, for drawing on a coloured surface (the share card). Display only. */
  palette?: BodyPalette;
};

/** `on` marks trained areas, `off` the rest of the figure, `ink` the Front/Back labels and the cardio heart. */
export type BodyPalette = { on: string; onInk: string; off: string; line: string; ink: string };

type Part = { m: Muscle; d: string };

// 100 × 200 figure, drawn as the left half (viewer's left) and mirrored. An anatomical outline with the main
// muscles drawn on it, each belonging to one of the app's body areas.
const OUTLINE_HALF =
  'M51 3C45 3 41.5 7.5 41.5 13C41.5 18 43 22 45 24.5L45 28C42 30 38 30.5 33 31C26 31.5 22 35 21.5 41' +
  'C21 47 21.5 52 21.5 58C21 64 20 69 19.5 74C18 82 17 90 16.5 97C15.5 101 15 105 16.5 109C18 112 21 111.5 22 108.5' +
  'C22.5 105 23 101 23.5 98C25.5 90 28 82 29.5 74C30.5 68 31 58 32 50C33.5 47 34.5 47 35 49C35 57 36 66 36.5 74' +
  'C36.8 80 35.5 86 34.5 92C33.5 100 33.5 110 34.5 120C35.5 132 37 141 37 148C36 156 35 164 36 172C36.8 178 37.5 182 37.5 186' +
  'C35.5 188 34.5 190 35.5 192C38 193 42 193 43.5 192C44 189 43.5 186 43.5 184C44.5 176 45.5 166 45.5 158' +
  'C45.5 153 46 149 46.5 146C48 136 49.5 124 49.5 108L49.5 104C50 103.5 50.5 103.5 51 103.5Z';

const DELT = 'M36 31.5C30 30.5 25 32.5 23.6 37.5C22.8 41 23.2 45 24.2 48C26.2 45 29.2 42.2 33 40.2C35 37.5 36.4 34.5 36 31.5Z';
const FOREARM = 'M23.5 71C21.5 78 19.5 86 18.5 94C20 95.5 22 95.5 23 94C25 86 27.5 79 29 71C27.5 69.5 25 69.5 23.5 71Z';
const box = (x: number, y: number, w: number, h: number, r = 1.6) =>
  `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;

const FRONT: Part[] = [
  { m: 'shoulders', d: DELT },
  { m: 'chest', d: 'M37.2 33C41.5 32 46 32 49.6 33.2V47.6C45 50 40 50 36.6 48C34.6 46.2 34 43.4 34.6 40.6C35.6 37.6 36.4 35 37.2 33Z' },
  { m: 'arms', d: 'M24.2 50C23 55 23.2 60.5 24.6 66C26.2 68 28.6 68 30 65.8C31.3 60 31.4 53.5 30.6 48C28.2 46.6 25.8 47.4 24.2 50Z' }, // biceps
  { m: 'arms', d: FOREARM },
  { m: 'core', d: box(43.8, 51.5, 5.8, 6.5) }, { m: 'core', d: box(43.8, 59.5, 5.8, 6.8) },
  { m: 'core', d: box(43.8, 67.8, 5.8, 6.8) },
  { m: 'core', d: 'M43.8 76.2H49.6V88.5C47 87.6 45 85 43.8 81.5Z' },
  { m: 'core', d: 'M37 50.5C39 51.5 41 52.5 42.5 53.5V80C40.5 82 39 84 38 86C37 78 36.5 70 36.3 62C36.2 57 36.4 53 37 50.5Z' }, // obliques
  { m: 'legs', d: 'M37.5 97C35.5 105 35 116 36.5 128C37.5 136 39.5 142 41.5 145C44 144 46.5 141 47.5 136C48.5 126 48.8 112 48.5 101C45 99.5 41 98 37.5 97Z' }, // quads
  { m: 'legs', d: 'M38 152C36.8 159 36.8 167 38 175C39 179 40.2 181 41.5 181C43 175 44.3 166 44.3 158C44.2 154 43.5 151.5 42 150.5C40.5 150.3 39.2 150.8 38 152Z' }, // shins
];
const BACK: Part[] = [
  { m: 'back', d: 'M49.6 25C47.5 28 43 30.5 37.5 32.5C40.5 36.5 44.5 43 49.6 52.5Z' }, // traps
  { m: 'shoulders', d: DELT },
  { m: 'back', d: 'M37 42C35.6 48 36 57 38.2 66C41 72 45 76 49.6 78V54.5C45.5 48.5 41.5 44.5 37 42Z' }, // lats
  { m: 'back', d: 'M42.5 79.5C44.8 81.3 47.2 82.5 49.6 83.2V88C46.5 88 43 87.5 40.5 86.5C40.8 84 41.4 81.6 42.5 79.5Z' }, // lower back
  { m: 'arms', d: 'M23.8 49C22.6 55 22.8 61 24.2 67C26 69 28.6 69 30.3 66.5C31.4 60 31.6 53 30.6 47.5C28.2 45.8 25.4 46.5 23.8 49Z' }, // triceps
  { m: 'arms', d: FOREARM },
  { m: 'glutes', d: 'M49.6 89.5C45 88.6 40.5 89 37.6 92C35.4 96 35.4 102 37.2 107C40 110.5 45 111 49.6 109.2Z' },
  { m: 'legs', d: 'M37.2 111.5C36 119 36.3 128 37.6 136C39 141 41.2 144 43.5 144C46 140 47.5 132 48 124C48.4 118 48.4 114 48 112C44.5 113.3 40.5 113 37.2 111.5Z' }, // hamstrings
  { m: 'legs', d: 'M38 151C36.2 157 36.2 164 38 170C39.3 173 41 173.5 42.3 171.5C44.3 166 44.7 158 43.8 152.5C42 150.5 39.8 150 38 151Z' }, // calves
];
const MIRROR = 'translate(100 0) scale(-1 1)';

// react-native-svg turns press handlers into DOM props on web (console noise), so on web the chips do the picking.
const SVG_TAPS = Platform.OS !== 'web';
const press = (fn: (() => void) | undefined) => (SVG_TAPS && fn ? { onPress: fn } : {});

export function BodyMap({ selected = [], heat, onToggle, size = 150, showChips = !!onToggle, palette }: Props) {
  const theme = useTheme();
  const color = palette
    ? { ...theme.color, accent: palette.on, onAccent: palette.onInk, track: palette.off, surfaceMuted: palette.off, divider: palette.line, textTertiary: palette.ink }
    : theme.color;
  const labelStyle = palette ? { color: palette.ink } : undefined;
  const fixedScale = palette ? { maxFontSizeMultiplier: 1.2 } : {};
  const on = new Set(selected);
  const maxHeat = Math.max(1, ...Object.values(heat ?? {}).map((n) => n ?? 0));

  // Untrained muscles stay visible against the outline so the figure reads as a body, not a blob.
  const rest = palette ? color.track : color.divider;
  const fillFor = (m: Muscle) => {
    if (heat) {
      const n = heat[m] ?? 0;
      return n > 0 ? { fill: color.accent, opacity: 0.35 + 0.65 * (n / maxHeat) } : { fill: rest, opacity: 1 };
    }
    return on.has(m) ? { fill: color.accent, opacity: 1 } : { fill: rest, opacity: 1 };
  };
  const trained = heat ? MUSCLES.filter((m) => (heat[m] ?? 0) > 0) : MUSCLES.filter((m) => on.has(m));

  // The outline is drawn twice: stroked, then filled, so the seam where the two halves meet disappears.
  const outline = (stroke: boolean) => (['', MIRROR] as const).map((t) => (
    <Path
      key={`${stroke}${t}`} d={OUTLINE_HALF} transform={t || undefined} fill={color.surfaceMuted}
      stroke={stroke ? color.divider : 'none'} strokeWidth={stroke ? 1.6 : 0} strokeLinejoin="round"
    />
  ));
  const figure = (parts: Part[], label: string) => (
    <View style={styles.figure}>
      <Svg width={size * 0.5} height={size} viewBox="0 0 100 200">
        {outline(true)}
        {outline(false)}
        {(['', MIRROR] as const).map((t) => (
          <G key={t || 'left'} transform={t || undefined}>
            {parts.map((p, i) => {
              const f = fillFor(p.m);
              return (
                <Path
                  key={i} d={p.d} fill={f.fill} fillOpacity={f.opacity}
                  stroke={palette ? 'none' : color.surfaceMuted} strokeWidth={0.7} strokeLinejoin="round"
                  {...press(onToggle ? () => onToggle(p.m) : undefined)}
                />
              );
            })}
          </G>
        ))}
      </Svg>
      <Text variant="caption" color="textTertiary" style={labelStyle} {...fixedScale}>{label}</Text>
    </View>
  );

  const cardio = heat ? (heat.cardio ?? 0) > 0 : on.has('cardio');
  return (
    <View style={{ gap: space[3] }}>
      <View
        style={styles.row}
        accessible={!onToggle}
        accessibilityLabel={trained.length ? copy.game.body.trained(trained.map((m) => copy.game.muscle[m]).join(', ')) : copy.game.body.none}
      >
        {figure(FRONT, copy.game.body.front)}
        {figure(BACK, copy.game.body.back)}
        <View style={styles.cardio}>
          <Svg width={34} height={34} viewBox="0 0 24 24" {...press(onToggle ? () => onToggle('cardio') : undefined)}>
            <Circle cx={12} cy={12} r={12} fill={cardio ? color.accent : color.track} />
            <Path d="M12 18.2s-5.6-3.4-6.9-6.9A3.4 3.4 0 0 1 12 8.6a3.4 3.4 0 0 1 6.9 2.7c-1.3 3.5-6.9 6.9-6.9 6.9z" fill={cardio ? color.onAccent : color.textTertiary} />
          </Svg>
          <Text variant="caption" color="textTertiary" style={labelStyle} {...fixedScale}>{copy.game.muscle.cardio}</Text>
        </View>
      </View>
      {heat ? <Text variant="caption" color="textTertiary" align="center">{copy.game.body.heatLegend}</Text> : null}
      {showChips && onToggle ? (
        <View style={styles.chips} accessibilityRole="none" accessibilityLabel={copy.game.body.pick}>
          {MUSCLES.map((m) => (
            <Chip key={m} role="checkbox" label={copy.game.muscle[m]} selected={on.has(m)} onPress={() => onToggle(m)} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: space[4] },
  figure: { alignItems: 'center', gap: space[1] },
  cardio: { alignItems: 'center', gap: space[1], paddingBottom: space[5] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
});
