import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { photo, radius, useTheme, type ColorToken } from '@/theme';

/**
 * Chunky progress bar with a highlight stripe (after Duolingo's quest bars). Purely visual:
 * pass `label` so screen readers hear the value, and always show the number in text nearby.
 */
export function ProgressBar({ value, max, tone = 'accent', height = 16, label }: { value: number; max: number; tone?: 'accent' | 'celebrate' | 'success'; height?: number; label: string }) {
  const { color } = useTheme();
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const fill = color[tone];
  return (
    <View
      accessible accessibilityRole="progressbar" accessibilityLabel={label}
      accessibilityValue={{ min: 0, max, now: Math.min(value, max) }}
      style={[styles.track, { height, backgroundColor: color.track }]}
    >
      {pct > 0 ? (
        // The end of the fill gets a strong edge: some fills (celebrate on light) are under 3:1 against the track (audit DA-007).
        <View style={[styles.fill, { width: `${Math.max(pct * 100, 8)}%`, backgroundColor: fill, borderRightWidth: pct < 1 ? 2 : 0, borderColor: color.borderStrong }]}>
          <View style={[styles.shine, { top: height * 0.2, height: Math.max(3, height * 0.22) }]} />
        </View>
      ) : null}
    </View>
  );
}

/** Ring around a centre (used for "your part this week"). Decorative: give the value in text. */
export function ProgressRing({ value, max, size = 64, stroke = 8, tone = 'accent', children }: {
  value: number; max: number; size?: number; stroke?: number; tone?: ColorToken; children?: React.ReactNode;
}) {
  const { color } = useTheme();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} aria-hidden>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color.track} strokeWidth={stroke} fill="none" />
        {pct > 0 ? (
          <Circle
            cx={size / 2} cy={size / 2} r={r} stroke={color[tone] as string} strokeWidth={stroke} fill="none" strokeLinecap="round"
            strokeDasharray={`${c * pct} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ) : null}
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: '100%', borderRadius: radius.full, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.full },
  shine: { position: 'absolute', left: 8, right: 8, borderRadius: radius.full, backgroundColor: photo.shine },
});
