import { useEffect, useId, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';
import { useTheme } from '@/theme';
import { useReducedMotion } from '@/lib/motion';
import { usePrefs } from '@/lib/prefs';
import { tap } from '@/lib/haptics';
import { RivePanu, riveReady } from './rive/RivePanu';

/**
 * Panu, the Talkoot panda (docs/product/RIVE.md). An original character built the way good app mascots are
 * built: a few rounded, geometric shapes, no black outlines, one shading tone per colour, big glossy eyes, an
 * asymmetric mouth, black limbs that read clearly in motion, and a sporty outfit (amber headband, teal tank top).
 *
 * It is a code rig, not a video: each body part is its own layer that we move with React Native's Animated
 * (squash and stretch, anticipation, overlap on the headband ties, idle breathing and random blinks), so the
 * panda reacts to what is happening in the app, stays tiny, and works on iOS, Android and the web.
 *
 * Rules (see docs/product/RIVE.md): Panu never guilt-trips, never looks sad or angry at you, and goes still when the
 * system asks for reduced motion. Calm mode keeps Panu but drops the big celebrations. People can hide Panu.
 */

export type PandaMood =
  | 'idle'    // breathing, blinking, the odd head tilt
  | 'happy'   // little hops
  | 'wave'    // hello
  | 'cheer'   // big jump with both arms up and sparkles
  | 'proud'   // chest out, sparkles, slow bounce
  | 'lift'    // dumbbell raises
  | 'run'     // running in place
  | 'zen'     // yoga: eyes closed, arms rise and fall with the breath
  | 'sleep'   // rest: eyes closed, Zzz
  | 'think';  // head tilt, looking up

type Face = {
  eyes: 'open' | 'happy' | 'closed' | 'up';
  mouth: 'soft' | 'smile' | 'grin' | 'o' | 'effort' | 'side';
  brows: 'neutral' | 'up' | 'think' | 'relaxed' | 'determined';
  /** Upper eyelid: how far it covers the eye (0–0.6) and its tilt (+ inner side lower = determined, − = sleepy). */
  lid?: [number, number];
};

const FACES: Record<PandaMood, Face> = {
  idle: { eyes: 'open', mouth: 'soft', brows: 'neutral', lid: [0.22, 0] },
  happy: { eyes: 'open', mouth: 'smile', brows: 'up' },
  wave: { eyes: 'open', mouth: 'smile', brows: 'up' },
  cheer: { eyes: 'happy', mouth: 'grin', brows: 'up' },
  proud: { eyes: 'happy', mouth: 'smile', brows: 'up' },
  lift: { eyes: 'open', mouth: 'effort', brows: 'determined', lid: [0.3, 1] }, // a determined grin, never a grimace
  run: { eyes: 'open', mouth: 'smile', brows: 'determined', lid: [0.14, 0.8] },
  zen: { eyes: 'closed', mouth: 'soft', brows: 'relaxed' },
  sleep: { eyes: 'closed', mouth: 'o', brows: 'relaxed' },
  think: { eyes: 'up', mouth: 'side', brows: 'think', lid: [0.3, -0.6] },
};

// Design units: everything is drawn in a 120 × 140 box and scaled.
const W = 120;
const H = 140;
const CX = W / 2;
const CY = H / 2;

// Fixed character palette (docs/product/RIVE.md): saturated, few colours, no black outlines. Like a brand mascot, Panu looks
// the same in light and dark mode; one shading tone per colour gives the volume, a soft contour only on white fur.
const FUR = '#FFFFFF';
const SHADE = '#CFDAE5';      // cool shade on white fur: a crescent on the lower right, never an outline
const INK = '#2A2E37';        // panda black
const INK_HI = '#4A5161';     // gloss on black parts
const TEAL = '#1DB3A6';
const TEAL_SHADE = '#13877E';
const TEAL_HI = '#63D8CD';
const AMBER = '#FFC53D';
const AMBER_SHADE = '#E89A12';
const BLUSH = '#FF9DB0';
const TONGUE = '#FF6E86';

/** Pear-shaped body (one silhouette with the head, the way chunky mascots read at a glance). */
const BODY = 'M60 64 C83 64 96 84 96 101 C96 118 82 125 60 125 C38 125 24 118 24 101 C24 84 37 64 60 64Z';

/** Five-point star on the tank top. */
const STAR = (() => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 2.7 : 6.2; const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${(70 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`;
  });
  return `M${pts.join(' L')}Z`;
})();

/** Resting arm angles in degrees (positive turns the left arm outward, negative the right arm). */
const REST: Record<PandaMood, [number, number]> = {
  idle: [10, -10], happy: [16, -16], wave: [10, -138], cheer: [132, -132], proud: [20, -20],
  lift: [12, -26], run: [22, -22], zen: [8, -8], sleep: [6, -6], think: [10, -10],
};

type Props = {
  mood?: PandaMood;
  /** Width in points; the height is 7/6 of it. */
  size?: number;
  /** Accessible description. Without it Panu is decorative and hidden from screen readers. */
  label?: string;
  /** Tap for a giggle (default on). */
  interactive?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Panu on screen. When a Rive file is set up (components/rive/source.ts) this is the Rive character, driven by the
 * same moods; until then, or where Rive cannot run (Expo Go), it is the code-drawn panda below.
 */
export function Panda(props: Props) {
  if (!riveReady) return <CodePanda {...props} />;
  return <RivePanda {...props} />;
}

function RivePanda({ mood = 'idle', size = 120, label, interactive = true, style }: Props) {
  const reduced = useReducedMotion();
  const a11y = label
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: label }
    : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const, 'aria-hidden': true };
  return (
    <View style={style}>
      <RivePanu
        mood={mood} width={size} height={(size * H) / W} reduced={reduced} a11y={a11y}
        onTap={interactive && !reduced ? tap : undefined}
        fallback={<CodePanda mood={mood} size={size} label={label} interactive={interactive} />}
      />
    </View>
  );
}

function CodePanda({ mood = 'idle', size = 120, label, interactive = true, style }: Props) {
  const reduced = useReducedMotion();
  const { color } = useTheme();
  const s = size / W;
  const clip = `pandaHead${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [giggle, setGiggle] = useState(false);
  const [v] = useState(() => ({
    y: new Animated.Value(0), sx: new Animated.Value(1), sy: new Animated.Value(1),
    head: new Animated.Value(0), headY: new Animated.Value(0),
    armL: new Animated.Value(REST[mood][0]), armR: new Animated.Value(REST[mood][1]),
    footL: new Animated.Value(0), footR: new Animated.Value(0),
    blink: new Animated.Value(1), tie: new Animated.Value(0), fx: new Animated.Value(0), lean: new Animated.Value(0),
  }));
  const face: Face = giggle ? { eyes: 'happy', mouth: 'grin', brows: 'up' } : FACES[mood];

  // ---------------------------------------------------------------- body language per mood
  useEffect(() => {
    const N = Platform.OS !== 'web';
    const to = (val: Animated.Value, toValue: number, duration: number, easing: (t: number) => number = Easing.inOut(Easing.sin)) =>
      Animated.timing(val, { toValue, duration, easing, useNativeDriver: N });
    const [restL, restR] = REST[mood];
    // Springs give limbs follow-through: they overshoot a little and settle, the way soft things move.
    const spring = (val: Animated.Value, toValue: number, friction = 5, tension = 90) =>
      Animated.spring(val, { toValue, friction, tension, useNativeDriver: N });

    if (giggle) {
      // A tap: quick squash, a stretchy hop, a wobbly landing.
      const boing = Animated.sequence([
        Animated.parallel([to(v.sx, 1.14, 90, Easing.out(Easing.quad)), to(v.sy, 0.84, 90, Easing.out(Easing.quad))]),
        Animated.parallel([to(v.sx, 0.94, 160, Easing.out(Easing.quad)), to(v.sy, 1.1, 160, Easing.out(Easing.quad)), to(v.y, -12, 180, Easing.out(Easing.quad)), to(v.armL, 40, 160), to(v.armR, -40, 160)]),
        Animated.parallel([to(v.y, 0, 180, Easing.in(Easing.quad)), to(v.armL, restL, 260), to(v.armR, restR, 260)]),
        Animated.parallel([to(v.sx, 1.06, 80), to(v.sy, 0.94, 80)]),
        Animated.parallel([
          Animated.spring(v.sx, { toValue: 1, friction: 3, tension: 160, useNativeDriver: N }),
          Animated.spring(v.sy, { toValue: 1, friction: 3, tension: 160, useNativeDriver: N }),
        ]),
      ]);
      boing.start();
      return () => boing.stop();
    }

    // Settle into the mood's resting pose first.
    const settle = Animated.parallel([
      to(v.y, 0, 180), to(v.sx, 1, 180), to(v.sy, 1, 180), to(v.head, mood === 'think' ? -9 : mood === 'sleep' ? 9 : 0, 260),
      to(v.headY, 0, 180), spring(v.armL, restL), spring(v.armR, restR), to(v.footL, 0, 160), to(v.footR, 0, 160), to(v.fx, 0, 0),
      to(v.lean, mood === 'wave' ? -3 : mood === 'think' ? 2 : 0, 320),
    ]);
    if (reduced) { settle.start(); return () => settle.stop(); }

    const breathe = (ms: number, amount = 0.025) => Animated.sequence([
      Animated.parallel([to(v.sy, 1 + amount, ms), to(v.sx, 1 - amount / 3, ms), to(v.headY, 1, ms)]),
      Animated.parallel([to(v.sy, 1, ms), to(v.sx, 1, ms), to(v.headY, 0, ms)]),
    ]);
    const hop = (height: number, armsUp: [number, number] | null, hang = 0) => Animated.sequence([
      // anticipation
      Animated.parallel([to(v.sx, 1.08, 120, Easing.out(Easing.quad)), to(v.sy, 0.9, 120, Easing.out(Easing.quad))]),
      // take-off: stretch, arms swing, ties trail
      Animated.parallel([
        to(v.y, -height, 240 + height * 4, Easing.out(Easing.quad)), to(v.sx, 0.95, 200), to(v.sy, 1.07, 200), to(v.headY, -0.9, 160),
        ...(armsUp ? [to(v.armL, armsUp[0], 200, Easing.out(Easing.back(2))), to(v.armR, armsUp[1], 200, Easing.out(Easing.back(2)))] : []),
        to(v.tie, 1, 240),
      ]),
      Animated.delay(hang),
      // fall
      Animated.parallel([to(v.y, 0, 220 + height * 3, Easing.in(Easing.quad)), to(v.sx, 1, 200), to(v.sy, 1, 200), to(v.tie, -0.6, 260), to(v.headY, 0.8, 220)]),
      // landing squash and recovery
      Animated.parallel([to(v.sx, 1.1, 80, Easing.out(Easing.quad)), to(v.sy, 0.9, 80, Easing.out(Easing.quad)), to(v.headY, -1.4, 90, Easing.out(Easing.quad))]),
      Animated.parallel([
        spring(v.sx, 1, 4, 140), spring(v.sy, 1, 4, 140), spring(v.headY, 0, 4, 120),
        to(v.tie, 0, 400),
        ...(armsUp ? [spring(v.armL, restL, 4, 70), spring(v.armR, restR, 4, 70)] : []),
      ]),
    ]);

    let loop: Animated.CompositeAnimation;
    switch (mood) {
      case 'happy':
        loop = Animated.sequence([hop(9, [34, -34]), Animated.delay(240), hop(6, null), Animated.delay(900)]);
        break;
      case 'cheer':
        loop = Animated.parallel([
          Animated.sequence([hop(26, [150, -150], 80), Animated.delay(280), hop(14, [120, -120]), Animated.delay(700)]),
          Animated.sequence([to(v.fx, 1, 1400, Easing.out(Easing.quad)), to(v.fx, 0, 0)]),
        ]);
        break;
      case 'proud':
        loop = Animated.parallel([
          Animated.sequence([breathe(700, 0.04), hop(5, null), Animated.delay(500)]),
          Animated.sequence([to(v.fx, 1, 1700, Easing.out(Easing.quad)), to(v.fx, 0, 0)]),
        ]);
        break;
      case 'wave':
        loop = Animated.parallel([
          Animated.sequence([
            ...Array.from({ length: 3 }, () => [to(v.armR, -112, 190), to(v.armR, -150, 190)]).flat(),
            spring(v.armR, restR, 4, 70), Animated.delay(1100),
          ]),
          Animated.sequence([to(v.head, 6, 380), Animated.delay(900), to(v.head, 0, 380), Animated.delay(550)]),
          Animated.sequence([to(v.lean, -4, 600), Animated.delay(700), to(v.lean, -1.5, 700), Animated.delay(500)]),
        ]);
        break;
      case 'lift':
        loop = Animated.sequence([
          Animated.parallel([to(v.armR, -122, 520, Easing.out(Easing.cubic)), to(v.sy, 0.97, 520), to(v.head, -4, 520), to(v.lean, 2.5, 520)]),
          Animated.delay(260),
          Animated.parallel([to(v.armR, restR, 620, Easing.inOut(Easing.cubic)), to(v.sy, 1, 620), to(v.head, 0, 620), to(v.lean, 0, 620)]),
          Animated.delay(320),
        ]);
        break;
      case 'run': {
        const step = (a: Animated.Value, b: Animated.Value, swing: number) => Animated.parallel([
          to(a, -7, 170, Easing.out(Easing.quad)), to(b, 0, 170), to(v.y, -3, 170, Easing.out(Easing.quad)),
          to(v.armL, restL + swing, 170), to(v.armR, restR + swing, 170), to(v.tie, swing > 0 ? 0.8 : -0.4, 170), to(v.lean, swing > 0 ? 1.6 : -1.6, 170),
        ]);
        const land = Animated.parallel([to(v.footL, 0, 150), to(v.footR, 0, 150), to(v.y, 0, 150, Easing.in(Easing.quad))]);
        loop = Animated.sequence([step(v.footL, v.footR, 26), land, step(v.footR, v.footL, -26), land]);
        break;
      }
      case 'zen':
        loop = Animated.sequence([
          Animated.parallel([to(v.armL, 150, 2200), to(v.armR, -150, 2200), to(v.sy, 1.04, 2200), to(v.headY, 1, 2200)]),
          Animated.delay(500),
          Animated.parallel([to(v.armL, restL, 2200), to(v.armR, restR, 2200), to(v.sy, 1, 2200), to(v.headY, 0, 2200)]),
          Animated.delay(400),
        ]);
        break;
      case 'sleep':
        loop = Animated.parallel([breathe(1600, 0.035), Animated.sequence([to(v.fx, 1, 3200, Easing.linear), to(v.fx, 0, 0)])]);
        break;
      case 'think':
        loop = Animated.parallel([
          Animated.sequence([breathe(1300), to(v.head, -12, 500), breathe(1300), to(v.head, -6, 500)]),
          Animated.sequence([to(v.lean, 3, 1800), to(v.lean, 1, 1800)]),
        ]);
        break;
      default:
        loop = Animated.parallel([
          Animated.sequence([breathe(1500), breathe(1500), to(v.head, 6, 520), Animated.delay(700), to(v.head, 0, 520), breathe(1500)]),
          Animated.sequence([to(v.lean, 1.8, 2400), to(v.lean, -1.8, 2400), to(v.lean, 0, 1200)]),
        ]);
    }
    const tieDrift = mood === 'run' || mood === 'happy' || mood === 'cheer' ? null
      : Animated.loop(Animated.sequence([to(v.tie, 0.35, 1600), to(v.tie, -0.2, 1600)]), { iterations: -1, resetBeforeIteration: false });
    const all = Animated.sequence([settle, Animated.loop(loop, { iterations: -1, resetBeforeIteration: false })]);
    all.start();
    tieDrift?.start();
    return () => { all.stop(); tieDrift?.stop(); };
  }, [mood, reduced, giggle, v]);

  // ---------------------------------------------------------------- blinking (only with open eyes)
  const canBlink = !reduced && (face.eyes === 'open' || face.eyes === 'up');
  useEffect(() => {
    if (!canBlink) return;
    const N = Platform.OS !== 'web';
    let timer: ReturnType<typeof setTimeout>;
    let running: Animated.CompositeAnimation | null = null;
    const once = () => Animated.sequence([
      Animated.timing(v.blink, { toValue: 0.08, duration: 70, useNativeDriver: N }),
      Animated.timing(v.blink, { toValue: 1, duration: 120, useNativeDriver: N }),
    ]);
    const next = () => {
      timer = setTimeout(() => {
        running = Math.random() < 0.2 ? Animated.sequence([once(), Animated.delay(90), once()]) : once();
        running.start(next);
      }, 2200 + Math.random() * 3200);
    };
    next();
    return () => { clearTimeout(timer); running?.stop(); v.blink.setValue(1); };
  }, [canBlink, v]);

  useEffect(() => {
    if (!giggle) return;
    const id = setTimeout(() => setGiggle(false), 1100);
    return () => clearTimeout(id);
  }, [giggle]);

  // ---------------------------------------------------------------- transforms
  const px = (n: Animated.Value | number) => (typeof n === 'number' ? n * s : Animated.multiply(n, s));
  const deg = (n: Animated.Value) => n.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] });
  /** Apply transforms around a pivot given in design units (layers are full-size, so their centre is CX, CY). */
  const around = (x: number, y: number, inner: object[]) => [
    { translateX: (x - CX) * s }, { translateY: (y - CY) * s }, ...inner, { translateX: (CX - x) * s }, { translateY: (CY - y) * s },
  ];
  /** Ears lag behind the body: they fold in on the way up and flick out on landing. */
  const earFlop = (side: number) => Animated.add(v.y, Animated.multiply(v.headY, 6)).interpolate({
    inputRange: [-30, -8, 0, 8], outputRange: [`${side * -14}deg`, `${side * -6}deg`, '0deg', `${side * 8}deg`], extrapolate: 'clamp',
  });
  const layer = (transform: object[], children: ReactNode, extra?: object) => (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform }, extra] as never}>
      <Svg width={W * s} height={H * s} viewBox={`0 0 ${W} ${H}`}>{children}</Svg>
    </Animated.View>
  );

  const body = (
    <View style={{ width: W * s, height: H * s, overflow: 'visible' }}>
      {/* ground shadow: a pill (never an oval), shrinks while Panu is in the air */}
      {layer([{ scaleX: v.y.interpolate({ inputRange: [-30, 0], outputRange: [0.55, 1], extrapolate: 'clamp' }) }],
        <Rect x={30} y={132} width={60} height={7} rx={3.5} fill={INK} opacity={0.13} />,
        { opacity: v.y.interpolate({ inputRange: [-30, 0], outputRange: [0.5, 1], extrapolate: 'clamp' }) })}

      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateY: px(v.y) }, ...around(CX, 134, [{ rotate: deg(v.lean) }, { scaleX: v.sx }, { scaleY: v.sy }])] }] as never}>
        {/* sparkles (cheer, proud): behind the body so they never cover the face */}
        {mood === 'cheer' || mood === 'proud' ? <Sparkles fx={v.fx} s={s} gold={AMBER} teal={TEAL} /> : null}

        {/* floating pill feet, angled a little outward */}
        {layer([{ translateY: px(v.footL) }], <Foot x={34} angle={-9} />)}
        {layer([{ translateY: px(v.footR) }], <Foot x={64} angle={9} />)}

        {/* body: pear shape, tank top, one shading tone each, the head's shadow under the chin */}
        {layer([], <>
          <Defs>
            <ClipPath id={`${clip}b`}><Path d={BODY} /></ClipPath>
            <ClipPath id={`${clip}s`}><Path d={SHIRT} /></ClipPath>
          </Defs>
          <Path d={BODY} fill={SHADE} />
          <G clipPath={`url(#${clip}b)`}>
            <Path d={BODY} fill={FUR} transform="translate(-5 -5)" />
            <Path d={SHIRT} fill={TEAL_SHADE} />
            <G clipPath={`url(#${clip}s)`}><Path d={BODY} fill={TEAL} transform="translate(-6 -6)" /></G>
            <Path d="M31 96 Q33 88 40 84" stroke={TEAL_HI} strokeWidth={3.4} strokeLinecap="round" fill="none" />
            <Path d="M40 78.5 Q60 100 80 78.5" stroke={TEAL_SHADE} strokeWidth={3.6} fill="none" strokeLinecap="round" />
            <Path d="M26 63 Q60 97 94 63Z" fill={INK} opacity={0.12} />
          </G>
          <Path d={STAR} fill={AMBER} stroke={AMBER} strokeWidth={1.6} strokeLinejoin="round" />
        </>)}

        {/* arms: behind the head, in front of the body; the dumbbell travels with the right paw */}
        {layer(around(32, 84, [{ rotate: deg(v.armL) }]), <Arm side={-1} />)}
        {layer(around(88, 84, [{ rotate: deg(v.armR) }]), <>
          {mood === 'lift' ? <Dumbbell /> : null}
          <Arm side={1} />
        </>)}

        {/* head (tilts around the neck, bobs with the breath) */}
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateY: Animated.multiply(v.headY, -1.6 * s) }, ...around(CX, 84, [{ rotate: deg(v.head) }])] }] as never}>
          {/* ears flop with the bounce (secondary motion) */}
          {layer(around(30, 28, [{ rotate: earFlop(-1) }]), <Ear cx={23} />)}
          {layer(around(90, 28, [{ rotate: earFlop(1) }]), <Ear cx={97} />)}
          {layer([], <>
            <Defs><ClipPath id={clip}><Rect x={12} y={10} width={96} height={74} rx={36} /></ClipPath></Defs>
            {/* fur tuft, tucked behind the head */}
            <Path d="M47 19 Q44 -0.5 55 4.5 Q59.5 -6.5 67 3.5 Q78 -1 73 19Z" fill={SHADE} />
            <Path d="M45.5 18 Q42.5 -1.5 53.5 3.5 Q58 -7.5 65.5 2.5 Q73 0 71 18Z" fill={FUR} />
            {/* head: shade, then lit fur offset up-left; headband with its own light and shade */}
            <Rect x={12} y={10} width={96} height={74} rx={36} fill={SHADE} />
            <G clipPath={`url(#${clip})`}>
              <Rect x={7} y={4} width={96} height={74} rx={36} fill={FUR} />
              <Path d="M4 22 Q60 3 116 22 L116 31.5 Q60 12.5 4 31.5Z" fill={AMBER} />
              <Path d="M4 28.6 Q60 9.6 116 28.6 L116 31.5 Q60 12.5 4 31.5Z" fill={AMBER_SHADE} />
              <Path d="M4 24.6 Q60 5.6 116 24.6 L116 26.4 Q60 7.4 4 26.4Z" fill={FUR} opacity={0.6} />
            </G>
            {/* muzzle volume */}
            <Path d="M41 67 Q60 53 79 67 Q82 85 60 86 Q38 85 41 67Z" fill={SHADE} opacity={0.5} />
            {/* eye patches droop outward, with gloss */}
            <Ellipse cx={41.5} cy={50} rx={13.5} ry={16.5} fill={INK} transform="rotate(28 41.5 50)" />
            <Ellipse cx={78.5} cy={50} rx={13.5} ry={16.5} fill={INK} transform="rotate(-28 78.5 50)" />
            <Path d="M30 41 Q32.5 36 37.5 35" stroke={INK_HI} strokeWidth={2.6} strokeLinecap="round" fill="none" />
            <Path d="M90 41 Q87.5 36 82.5 35" stroke={INK_HI} strokeWidth={2.6} strokeLinecap="round" fill="none" />
            <Brows kind={face.brows} />
            {/* cheeks, nose with a highlight, mouth */}
            <Ellipse cx={28.5} cy={68.5} rx={5.4} ry={3.4} fill={BLUSH} opacity={0.55} />
            <Ellipse cx={91.5} cy={68.5} rx={5.4} ry={3.4} fill={BLUSH} opacity={0.55} />
            <Path d="M53.5 61.5 Q60 57.5 66.5 61.5 Q67 65.6 60 68.6 Q53 65.6 53.5 61.5Z" fill={INK} />
            <Ellipse cx={58} cy={60.6} rx={2.3} ry={1.15} fill={FUR} opacity={0.85} />
            <Mouth kind={face.mouth} />
          </>)}
          {/* eyes blink on their own layer */}
          {layer(around(CX, 48, [{ scaleY: v.blink }]), <Eyes kind={face.eyes} lid={face.lid} id={clip} />)}
          {/* headband ties flutter behind the right side of the head */}
          {layer(around(100, 24, [{ rotate: v.tie.interpolate({ inputRange: [-1, 1], outputRange: ['-28deg', '28deg'] }) }]), <>
            <Rect x={98} y={20} width={17} height={7.4} rx={3.7} fill={AMBER} transform="rotate(12 100 24)" />
            <Rect x={98} y={24} width={13.5} height={7.4} rx={3.7} fill={AMBER_SHADE} transform="rotate(46 100 24)" />
          </>)}
        </Animated.View>

        {mood === 'sleep' && !reduced ? <Zzz fx={v.fx} s={s} tint={color.textSecondary} /> : null}
      </Animated.View>
    </View>
  );

  const a11y = label
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: label }
    : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const, 'aria-hidden': true };

  if (!interactive) return <View style={[{ width: W * s, height: H * s }, style]} {...a11y}>{body}</View>;
  return (
    <Pressable
      {...a11y}
      accessible={!!label}
      onPress={() => { if (!reduced) { tap(); setGiggle(true); } }}
      style={[{ width: W * s, height: H * s }, Platform.OS === 'web' && ({ cursor: 'pointer' } as never), style]}
    >
      {body}
    </Pressable>
  );
}

// ---------------------------------------------------------------- face parts

const SHIRT = 'M14 82 Q30 79 40 77 Q60 99 80 77 Q90 79 106 82 L106 130 L14 130Z';
const EYE_X = [43.5, 76.5];

/** Big, glossy eyes: the most expressive part of the character. */
function Eyes({ kind, lid, id }: { kind: Face['eyes']; lid?: [number, number]; id: string }) {
  if (kind === 'happy') {
    return <>
      <Path d="M35.5 50.5 Q43.5 40 51.5 50.5" stroke={FUR} strokeWidth={3.8} strokeLinecap="round" fill="none" />
      <Path d="M68.5 50.5 Q76.5 40 84.5 50.5" stroke={FUR} strokeWidth={3.8} strokeLinecap="round" fill="none" />
    </>;
  }
  if (kind === 'closed') {
    return <>
      <Path d="M35.5 46 Q43.5 54.5 51.5 46" stroke={FUR} strokeWidth={3.4} strokeLinecap="round" fill="none" />
      <Path d="M68.5 46 Q76.5 54.5 84.5 46" stroke={FUR} strokeWidth={3.4} strokeLinecap="round" fill="none" />
    </>;
  }
  const [dx, dy] = kind === 'up' ? [-1.8, -2.6] : [1, 0.8];
  const [cover, tilt] = lid ?? [0, 0];
  return <>
    {cover > 0 ? (
      <Defs>{EYE_X.map((x, i) => <ClipPath key={x} id={`${id}e${i}`}><Circle cx={x} cy={48} r={9.2} /></ClipPath>)}</Defs>
    ) : null}
    {EYE_X.map((x, i) => {
      // The lid is a patch-black shape across the top of the eye; its inner or outer corner dips with the mood.
      const inner = i === 0 ? 1 : -1; // direction towards the nose
      const base = 38.8 + cover * 18.4;
      const yIn = base + tilt * 3.2;
      const yOut = base - tilt * 3.2;
      const [yl, yr] = inner === 1 ? [yOut, yIn] : [yIn, yOut];
      return (
        <G key={x}>
          <Circle cx={x} cy={48} r={9.2} fill={FUR} />
          <Circle cx={x + dx} cy={48 + dy} r={6.1} fill={INK} />
          <Circle cx={x + dx - 2.3} cy={48 + dy - 2.5} r={2.6} fill={FUR} />
          <Circle cx={x + dx + 2.4} cy={48 + dy + 2.3} r={1.15} fill={FUR} opacity={0.9} />
          {cover > 0 ? (
            <G clipPath={`url(#${id}e${i})`}>
              <Path d={`M${x - 11} 36 L${x + 11} 36 L${x + 11} ${yr} L${x - 11} ${yl}Z`} fill={INK} />
            </G>
          ) : null}
        </G>
      );
    })}
  </>;
}

/** Mouths are big and lean to one side: more alive than a centred curve. */
function Mouth({ kind }: { kind: Face['mouth'] }) {
  switch (kind) {
    case 'smile':
      return <>
        <Path d="M51 71 Q61 74 71.5 70 Q70 85 61 85 Q52.5 84.5 51 71Z" fill={INK} />
        <Path d="M52.6 72.2 Q61 75.2 70 71.4 L69.6 74.2 Q61 78 53 75Z" fill={FUR} />
        <Path d="M54.6 80 Q61 76 67.6 79.4 Q65 84.6 61 84.7 Q56.6 84.4 54.6 80Z" fill={TONGUE} />
      </>;
    case 'grin':
      return <>
        <Path d="M48.5 70 Q61 74.5 74 68.5 Q72 89 61 89 Q50 88.5 48.5 70Z" fill={INK} />
        <Path d="M50.4 71.4 Q61 75.6 72.2 70 L71.6 73.4 Q61 78.6 51 74.6Z" fill={FUR} />
        <Path d="M53 83 Q61 77.6 69.6 82.2 Q66.4 88.6 61 88.7 Q55.6 88.4 53 83Z" fill={TONGUE} />
      </>;
    case 'o':
      return <Circle cx={61.5} cy={75} r={3.6} fill={INK} />;
    case 'effort':
      return <>
        <Path d="M51.5 71 Q61 75 71 70 Q69.5 80.5 61 80.6 Q53 80.2 51.5 71Z" fill={INK} />
        <Path d="M53.3 72.3 Q61 75.6 69.4 71.6 L68.8 75.6 Q61 79 54.2 76.4Z" fill={FUR} />
      </>;
    case 'side':
      return <Path d="M55 75 Q62 77 70 72.2" stroke={INK} strokeWidth={3.2} strokeLinecap="round" fill="none" />;
    default:
      return <Path d="M53 72 Q61 77.5 69 71" stroke={INK} strokeWidth={3.2} strokeLinecap="round" fill="none" />;
  }
}

const BROWS: Record<Face['brows'], [string, string]> = {
  neutral: ['M33 31.5 Q40 27.5 47 29.5', 'M73 29.5 Q80 27.5 87 31.5'],
  up: ['M33 29 Q40 24.2 47 26.8', 'M73 26.8 Q80 24.2 87 29'],
  think: ['M33 28.4 Q40 24 47 26.6', 'M73 31.8 Q80 30.4 87 32'],
  relaxed: ['M34 32.8 Q40.5 31.2 47 32.6', 'M73 32.6 Q79.5 31.2 86 32.8'],
  determined: ['M33 28.8 Q40.5 28.6 47.5 32.4', 'M72.5 32.4 Q79.5 28.6 87 28.8'],
};

/** Eyebrows carry most of the emotion, so every mood sets them. */
function Brows({ kind }: { kind: Face['brows'] }) {
  return <>{BROWS[kind].map((d) => <Path key={d} d={d} stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />)}</>;
}

// Arms are one soft, tapered shape each (shoulder → elbow → mitten), drawn for the left side and mirrored.
const ARM_L = 'M31 80 C24 82 19.5 91 19 99.5 C18.6 106.5 22.5 111.6 28 111.6 C33.4 111.6 36.4 107.4 35.8 101.6 C35.4 97 37.4 91 38.6 86.4 C39.6 82 35.6 78.6 31 80Z';
const THUMB_L = 'M33.6 100.5 C37.8 99.4 40.2 102.4 38.2 105.2 C36.8 107 34.6 106.6 33.8 105';

/** A soft mitten arm with a thumb and a gloss line. `side` -1 = left, 1 = right (mirrored around the centre). */
function Arm({ side }: { side: -1 | 1 }) {
  return (
    <G transform={side === 1 ? `translate(${W} 0) scale(-1 1)` : undefined}>
      <Path d={ARM_L} fill={INK} />
      <Path d={THUMB_L} fill={INK} />
      <Path d="M24.4 90 Q22.4 95.5 22.6 101" stroke={INK_HI} strokeWidth={2.6} strokeLinecap="round" fill="none" />
    </G>
  );
}

/** A round ear with an inner shade and a gloss arc. */
function Ear({ cx }: { cx: number }) {
  const out = cx < CX ? -1 : 1;
  return <>
    <Circle cx={cx} cy={20} r={14.5} fill={INK} />
    <Circle cx={cx - out * 1.5} cy={22} r={7.2} fill={INK_HI} opacity={0.55} />
    <Path d={`M${cx + out * 9.5} 11.5 Q${cx + out * 4} 6.5 ${cx - out * 2} 6.8`} stroke={INK_HI} strokeWidth={3} strokeLinecap="round" fill="none" />
  </>;
}

/** Floating pill foot with an amber sole: a trainer in two shapes. */
function Foot({ x, angle }: { x: number; angle: number }) {
  return (
    <G transform={`rotate(${angle} ${x + 11} 128)`}>
      <Rect x={x} y={121} width={22} height={13} rx={6.5} fill={INK} />
      <Rect x={x + 1} y={129.5} width={20} height={4.5} rx={2.25} fill={AMBER} />
      <Path d={`M${x + 5} 124.5 L${x + 11} 124.5`} stroke={INK_HI} strokeWidth={2.4} strokeLinecap="round" />
    </G>
  );
}

function Dumbbell() {
  return <>
    <Rect x={72} y={103.8} width={33} height={4.6} rx={2.3} fill="#5B6170" />
    <Rect x={68} y={96} width={8.5} height={20} rx={4.25} fill={AMBER} />
    <Rect x={72.5} y={96} width={4} height={20} rx={2} fill={AMBER_SHADE} />
    <Rect x={100.5} y={96} width={8.5} height={20} rx={4.25} fill={AMBER} />
    <Rect x={105} y={96} width={4} height={20} rx={2} fill={AMBER_SHADE} />
  </>;
}

// ---------------------------------------------------------------- effects

/** Four-point stars that pop out around Panu. Rounded joins keep them on-style. */
function Sparkles({ fx, s, gold, teal }: { fx: Animated.Value; s: number; gold: string; teal: string }) {
  const spots = [
    { x: 6, y: 30, c: gold, d: 0, k: 1 }, { x: 104, y: 18, c: teal, d: 0.12, k: 0.8 },
    { x: 108, y: 70, c: gold, d: 0.25, k: 0.7 }, { x: 2, y: 82, c: teal, d: 0.35, k: 0.75 },
  ];
  return <>
    {spots.map((p, i) => {
      const scale = fx.interpolate({ inputRange: [0, p.d, p.d + 0.2, p.d + 0.5, 1], outputRange: [0, 0, p.k * 1.2, p.k, 0], extrapolate: 'clamp' });
      const rotate = fx.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${i % 2 ? -90 : 90}deg`] });
      return (
        <Animated.View key={i} pointerEvents="none" style={[styles.fx, { left: p.x * s, top: p.y * s, width: 14 * s, height: 14 * s, transform: [{ scale }, { rotate }] }] as never}>
          <Svg width={14 * s} height={14 * s} viewBox="0 0 14 14">
            <Path d="M7 0.8 Q8 6 13.2 7 Q8 8 7 13.2 Q6 8 0.8 7 Q6 6 7 0.8Z" fill={p.c} stroke={p.c} strokeWidth={1.2} strokeLinejoin="round" />
          </Svg>
        </Animated.View>
      );
    })}
  </>;
}

function Zzz({ fx, s, tint }: { fx: Animated.Value; s: number; tint: string }) {
  return <>
    {[0, 0.45].map((d, i) => {
      const t = fx.interpolate({ inputRange: [0, d, d + 0.55, 1], outputRange: [0, 0, 1, 1], extrapolate: 'clamp' });
      return (
        <Animated.View key={i} pointerEvents="none" style={[styles.fx, {
          left: (96 + i * 6) * s, top: 18 * s, width: 16 * s, height: 16 * s,
          opacity: t.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 1, 1, 0] }),
          transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -22 * s] }) }, { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, 8 * s] }) }, { scale: 0.7 + i * 0.3 }],
        }] as never}>
          <Svg width={16 * s} height={16 * s} viewBox="0 0 16 16">
            <Path d="M3 3.5 H12.5 L3.5 12.5 H13" stroke={tint} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </Svg>
        </Animated.View>
      );
    })}
  </>;
}

/** Whether Panu should appear at all (people can switch Panu off in Game settings). */
export function useMascot() {
  const [p] = usePrefs();
  return p.mascot;
}

const styles = StyleSheet.create({
  fx: { position: 'absolute' },
});
