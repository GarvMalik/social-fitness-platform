import { Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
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

type Shape = { m: Muscle | null; x: number; y: number; w: number; h: number; r?: number };

// 100 × 200 figure. Shapes are rounded blocks: friendly, readable at small sizes, not anatomical.
const SILHOUETTE: Shape[] = [
  { m: null, x: 45, y: 28, w: 10, h: 8, r: 3 }, // neck
  { m: null, x: 37, y: 90, w: 26, h: 13, r: 5 }, // hips
  { m: null, x: 14, y: 102, w: 9, h: 10, r: 4.5 }, { m: null, x: 77, y: 102, w: 9, h: 10, r: 4.5 }, // hands
  { m: null, x: 37, y: 184, w: 12, h: 7, r: 3.5 }, { m: null, x: 51, y: 184, w: 12, h: 7, r: 3.5 }, // feet
];
const FRONT: Shape[] = [
  { m: 'shoulders', x: 22, y: 37, w: 15, h: 13, r: 6.5 }, { m: 'shoulders', x: 63, y: 37, w: 15, h: 13, r: 6.5 },
  { m: 'chest', x: 37.5, y: 38, w: 12, h: 19, r: 6 }, { m: 'chest', x: 50.5, y: 38, w: 12, h: 19, r: 6 },
  { m: 'core', x: 39, y: 59, w: 22, h: 30, r: 7 },
  { m: 'arms', x: 19, y: 52, w: 9, h: 24, r: 4.5 }, { m: 'arms', x: 72, y: 52, w: 9, h: 24, r: 4.5 },
  { m: 'arms', x: 16, y: 78, w: 8, h: 23, r: 4 }, { m: 'arms', x: 76, y: 78, w: 8, h: 23, r: 4 },
  { m: 'legs', x: 37, y: 104, w: 12, h: 40, r: 6 }, { m: 'legs', x: 51, y: 104, w: 12, h: 40, r: 6 },
  { m: 'legs', x: 38, y: 146, w: 10, h: 37, r: 5 }, { m: 'legs', x: 52, y: 146, w: 10, h: 37, r: 5 },
];
const BACK: Shape[] = [
  { m: 'shoulders', x: 22, y: 37, w: 15, h: 13, r: 6.5 }, { m: 'shoulders', x: 63, y: 37, w: 15, h: 13, r: 6.5 },
  { m: 'back', x: 37.5, y: 38, w: 25, h: 44, r: 8 },
  { m: 'arms', x: 19, y: 52, w: 9, h: 24, r: 4.5 }, { m: 'arms', x: 72, y: 52, w: 9, h: 24, r: 4.5 },
  { m: 'arms', x: 16, y: 78, w: 8, h: 23, r: 4 }, { m: 'arms', x: 76, y: 78, w: 8, h: 23, r: 4 },
  { m: 'glutes', x: 37, y: 84, w: 26, h: 20, r: 8 },
  { m: 'legs', x: 37, y: 106, w: 12, h: 38, r: 6 }, { m: 'legs', x: 51, y: 106, w: 12, h: 38, r: 6 },
  { m: 'legs', x: 38, y: 146, w: 10, h: 37, r: 5 }, { m: 'legs', x: 52, y: 146, w: 10, h: 37, r: 5 },
];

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

  const fillFor = (m: Muscle | null) => {
    if (!m) return { fill: color.surfaceMuted, opacity: 1 };
    if (heat) {
      const n = heat[m] ?? 0;
      return n > 0 ? { fill: color.accent, opacity: 0.35 + 0.65 * (n / maxHeat) } : { fill: color.track, opacity: 1 };
    }
    return on.has(m) ? { fill: color.accent, opacity: 1 } : { fill: color.track, opacity: 1 };
  };
  const trained = heat ? MUSCLES.filter((m) => (heat[m] ?? 0) > 0) : MUSCLES.filter((m) => on.has(m));

  const figure = (shapes: Shape[], label: string) => (
    <View style={styles.figure}>
      <Svg width={size * 0.5} height={size} viewBox="0 0 100 200">
        <Circle cx={50} cy={17} r={11} fill={color.surfaceMuted} stroke={color.divider} strokeWidth={1} />
        {[...SILHOUETTE, ...shapes].map((s, i) => {
          const f = fillFor(s.m);
          return (
            <Rect
              key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r ?? 4}
              fill={f.fill} fillOpacity={f.opacity} stroke={color.divider} strokeWidth={0.8}
              {...press(onToggle && s.m ? () => onToggle(s.m!) : undefined)}
            />
          );
        })}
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
