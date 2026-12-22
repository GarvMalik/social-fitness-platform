import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { radius, space, useTheme } from '@/theme';
import { useReducedMotion } from '@/lib/motion';
import { Text } from './Text';
import { Panda, useMascot, type PandaMood } from './Panda';

/** One line per day from a set, so Panu doesn't repeat itself but doesn't change on every render either. */
export function usePandaLine(lines: readonly string[]) {
  const [day] = useState(() => Math.floor(Date.now() / 86_400_000));
  return lines[day % lines.length] ?? '';
}

/**
 * Panu with a speech bubble: the mascot speaks in short, kind lines (never nagging). The bubble pops in with a
 * small spring; reduced motion fades it in instead. Renders nothing when Panu is switched off.
 */
export function PandaSays({ mood = 'idle', text, size = 84, align = 'left', style }: {
  mood?: PandaMood; text: string; size?: number; align?: 'left' | 'right'; style?: StyleProp<ViewStyle>;
}) {
  const show = useMascot();
  const { color } = useTheme();
  const reduced = useReducedMotion();
  const [pop] = useState(() => new Animated.Value(0));
  useEffect(() => {
    pop.setValue(0);
    const N = Platform.OS !== 'web';
    const a = reduced
      ? Animated.timing(pop, { toValue: 1, duration: 150, useNativeDriver: N })
      : Animated.sequence([Animated.delay(180), Animated.spring(pop, { toValue: 1, friction: 6, tension: 140, useNativeDriver: N })]);
    a.start();
    return () => a.stop();
  }, [text, reduced, pop]);
  if (!show) return null;

  const bubble = (
    <Animated.View
      accessibilityLiveRegion="polite"
      style={[styles.bubble, {
        backgroundColor: color.surface, borderColor: color.divider,
        opacity: pop.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
        transform: reduced ? [] : [
          { translateX: pop.interpolate({ inputRange: [0, 1], outputRange: [align === 'left' ? -10 : 10, 0] }) },
          { scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] }) },
        ],
      }] as never}
    >
      <View style={[styles.tail, align === 'left' ? styles.tailLeft : styles.tailRight, { backgroundColor: color.surface, borderColor: color.divider }]} />
      <Text variant="callout" style={{ fontWeight: '600' }}>{text}</Text>
    </Animated.View>
  );
  return (
    <View style={[styles.row, align === 'right' && { flexDirection: 'row-reverse' }, style]}>
      <Panda mood={mood} size={size} />
      {bubble}
    </View>
  );
}

/** The panda when Panu is on, otherwise whatever fallback the caller passes (usually the old art). */
export function MascotOr({ mood, size, fallback }: { mood: PandaMood; size: number; fallback?: React.ReactNode }) {
  const show = useMascot();
  return show ? <Panda mood={mood} size={size} /> : <>{fallback ?? null}</>;
}

// ---------------------------------------------------------------- confetti

type Piece = { x: number; vx: number; up: number; spin: number; delay: number; w: number; h: number; color: number; round: boolean };

/**
 * A one-shot confetti burst for the big moments only (strong week, complete band, season end). Pieces fly up
 * from a point, tumble and fall under gravity, then fade. Not shown with reduced motion or with celebrations off.
 */
export function Confetti({ run, originY = 0.22, count = 56 }: { run: boolean; originY?: number; count?: number }) {
  const reduced = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const { memberColors, color } = useTheme();
  const [t] = useState(() => new Animated.Value(0));
  const [pieces] = useState<Piece[]>(() => Array.from({ length: count }, (_, i) => ({
    x: (Math.random() - 0.5) * 50,
    vx: (Math.random() - 0.5) * 2.6,
    up: 0.7 + Math.random() * 0.55,
    spin: (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 720),
    delay: Math.random() * 0.12,
    w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
    color: i, round: Math.random() < 0.3,
  })));
  useEffect(() => {
    if (!run || reduced) return;
    t.setValue(0);
    const a = Animated.timing(t, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' });
    a.start();
    return () => a.stop();
  }, [run, reduced, t]);
  if (!run || reduced) return null;

  const palette = [color.celebrate, ...memberColors];
  const ox = width / 2;
  const oy = height * originY;
  const steps = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} aria-hidden>
      {pieces.map((p, i) => {
        // Projectile: up fast, then gravity. Sampled into keyframes so it runs on the native driver.
        const local = (k: number) => Math.max(0, (k - p.delay) / (1 - p.delay));
        const xs = steps.map((k) => ox + p.x + p.vx * width * 0.42 * local(k) * (1 - 0.25 * local(k)));
        const ys = steps.map((k) => { const u = local(k); return oy - p.up * height * 1.15 * u + height * 1.55 * u * u; });
        return (
          <Animated.View key={i} style={[styles.piece, {
            width: p.w, height: p.round ? p.w : p.h, borderRadius: p.round ? p.w / 2 : 2, backgroundColor: palette[p.color % palette.length],
            opacity: t.interpolate({ inputRange: [0, p.delay, p.delay + 0.02, 0.8, 1], outputRange: [0, 0, 1, 1, 0] }),
            transform: [
              { translateX: t.interpolate({ inputRange: steps, outputRange: xs }) },
              { translateY: t.interpolate({ inputRange: steps, outputRange: ys }) },
              { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spin}deg`] }) },
              { scaleX: t.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [1, 0.3, 1, 0.3, 1] }) },
            ],
          }] as never} />
        );
      })}
    </View>
  );
}


const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  bubble: {
    flex: 1, paddingHorizontal: space[4], paddingVertical: space[3], borderRadius: radius.lg,
    borderWidth: 2, borderBottomWidth: 4,
  },
  tail: { position: 'absolute', top: '50%', marginTop: -7, width: 14, height: 14, transform: [{ rotate: '45deg' }] },
  tailLeft: { left: -8, borderLeftWidth: 2, borderBottomWidth: 2 },
  tailRight: { right: -8, borderRightWidth: 2, borderTopWidth: 2 },
  piece: { position: 'absolute', left: 0, top: 0 },
});
