import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import { BACKGROUNDS, HAIR_COLORS, SKINS, TOPS, type AvatarSpec } from '@/data/avatar';

const INK = '#2A2E37';
const WHITE = '#FFFFFF';
const MOUTH = '#6B2C2C';
const TONGUE = '#F06C7E';
const AMBER = '#FFC53D';
const AMBER_SHADE = '#E89A12';
const PIPO = '#2F66CC';
const PIPO_SHADE = '#234FA3';

/** Mix a hex colour towards black (f > 0) or white (f < 0). */
function tint(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(f > 0 ? c * (1 - f) : c + (255 - c) * -f));
  return `#${ch.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

// Overflow above the circle: hair and hats may poke out of the top, as on a sticker.
const TOP = 14;

/**
 * A person's character (D-028), built like the app's mascot: rounded shapes, no outlines, one shading tone per
 * colour, big close-set eyes. Purely decorative; names are always shown next to it.
 */
export function CharacterAvatar({ spec, size }: { spec: AvatarSpec; size: number }) {
  const id = `ca${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const skin = SKINS[spec.skin] ?? SKINS[1];
  const skinShade = tint(skin, 0.14);
  const hair = HAIR_COLORS[spec.hairColor] ?? HAIR_COLORS[0];
  const hairHi = tint(hair, -0.3);
  const top = TOPS[spec.top] ?? TOPS[0];
  const topShade = tint(top, 0.2);
  const bg = BACKGROUNDS[spec.bg] ?? BACKGROUNDS[0];
  const covered = spec.hat === 'pipo' || spec.hat === 'cap' || spec.hat === 'panda';
  const longBack = spec.hair === 'long' || spec.hair === 'bob';
  const frontHair = covered && !longBack && spec.hair !== 'none' ? 'buzz' : spec.hair;
  const scale = size / 100;

  return (
    <View style={{ width: size, height: size }} aria-hidden>
      <Svg width={size} height={size * (100 + TOP) / 100} viewBox={`0 ${-TOP} 100 ${100 + TOP}`} style={{ position: 'absolute', top: -TOP * scale, left: 0 }}>
        <Defs>
          <ClipPath id={`${id}c`}><Circle cx={50} cy={50} r={50} /></ClipPath>
          <ClipPath id={`${id}h`}><Rect x={29} y={24} width={42} height={46} rx={15} /></ClipPath>
          <ClipPath id={`${id}e`}><Circle cx={43} cy={49} r={6.2} /><Circle cx={57} cy={49} r={6.2} /></ClipPath>
        </Defs>
        <Circle cx={50} cy={50} r={50} fill={bg} />

        {/* inside the circle: back hair, neck, top */}
        <G clipPath={`url(#${id}c)`}>
          {spec.hair === 'long' ? <Path d="M25 40 Q23 13 50 13 Q77 13 75 40 L77 84 Q70 90 63 82 L63 44 L37 44 L37 82 Q30 90 23 84Z" fill={hair} /> : null}
          {spec.hair === 'bob' ? <Path d="M25 40 Q23 13 50 13 Q77 13 75 40 L76 67 Q70 72 64 67 L64 44 L36 44 L36 67 Q30 72 24 67Z" fill={hair} /> : null}
          <Rect x={44} y={64} width={12} height={16} rx={5} fill={skinShade} />
          <Path d="M10 106 Q12 80 50 77 Q88 80 90 106Z" fill={top} />
          <Path d="M70 80.5 Q87 85 89 106 L77 106 Q78 90 70 80.5Z" fill={topShade} opacity={0.65} />
          <Path d="M42 78.2 Q50 86.5 58 78.2" stroke={topShade} strokeWidth={3.2} strokeLinecap="round" fill="none" />
        </G>

        {/* ears and head (one shading tone, lit from the top left) */}
        <Circle cx={29.5} cy={51} r={5.6} fill={skinShade} />
        <Circle cx={70.5} cy={51} r={5.6} fill={skinShade} />
        <Rect x={29} y={24} width={42} height={46} rx={15} fill={skinShade} />
        <G clipPath={`url(#${id}h)`}><Rect x={26.5} y={21.5} width={42} height={46} rx={15} fill={skin} /></G>

        {/* facial hair sits under the mouth */}
        {spec.facial === 'stubble' ? <Path d="M30 56 Q31 71.5 50 71.5 Q69 71.5 70 56 Q66 66 50 66 Q34 66 30 56Z" fill={hair} opacity={0.28} /> : null}
        {spec.facial === 'beard' ? <Path d="M29.5 52 Q29 74 50 75 Q71 74 70.5 52 Q68 64 60 64.5 Q55 61 50 61.5 Q45 61 40 64.5 Q32 64 29.5 52Z" fill={hair} /> : null}

        {/* eyes: big, close together, glossy; "cool" gets lids */}
        {[43, 57].map((x) => (
          <G key={x}>
            <Circle cx={x} cy={49} r={6.2} fill={WHITE} />
            <Circle cx={x + 1.2} cy={49.6} r={3.7} fill={INK} />
            <Circle cx={x - 0.2} cy={48.2} r={1.35} fill={WHITE} />
          </G>
        ))}
        {spec.expr === 'cool' ? (
          <G clipPath={`url(#${id}e)`}>
            <Path d="M35 40 L65 40 L65 47.6 L50 46 L35 47.6Z" fill={skinShade} />
            <Path d="M36 47.6 L50 46 L64 47.6" stroke={INK} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          </G>
        ) : null}

        {/* brows, nose, cheeks, mouth */}
        {spec.expr === 'grin'
          ? <><Path d="M37.5 38.6 Q42.5 35.6 47.5 37.4" stroke={hair} strokeWidth={2.8} strokeLinecap="round" fill="none" /><Path d="M52.5 37.4 Q57.5 35.6 62.5 38.6" stroke={hair} strokeWidth={2.8} strokeLinecap="round" fill="none" /></>
          : spec.expr === 'cool'
            ? <><Path d="M37.5 41 Q42.5 39.4 47.5 40.6" stroke={hair} strokeWidth={2.8} strokeLinecap="round" fill="none" /><Path d="M52.5 40.6 Q57.5 39.4 62.5 41" stroke={hair} strokeWidth={2.8} strokeLinecap="round" fill="none" /></>
            : <><Path d="M37.5 40.4 Q42.5 37.6 47.5 39.2" stroke={hair} strokeWidth={2.8} strokeLinecap="round" fill="none" /><Path d="M52.5 39.2 Q57.5 37.6 62.5 40.4" stroke={hair} strokeWidth={2.8} strokeLinecap="round" fill="none" /></>}
        <Path d="M49.2 52.6 Q53.2 53 53 56.6 Q51.6 58.2 49 57.4Z" fill={skinShade} />
        <Circle cx={36.5} cy={58.5} r={3.6} fill="#FF8FA3" opacity={0.35} />
        <Circle cx={63.5} cy={58.5} r={3.6} fill="#FF8FA3" opacity={0.35} />
        {spec.facial === 'mustache' ? <Path d="M43.5 60 Q47 56.8 50.5 59 Q54 56.8 57.5 60 Q54 61.6 50.5 60.5 Q47 61.6 43.5 60Z" fill={hair} /> : null}
        {spec.expr === 'grin' ? (
          <>
            <Path d="M43.5 61 Q50.5 63.5 57.5 60.5 Q56.5 69.5 50.5 69.5 Q44.5 69 43.5 61Z" fill={MOUTH} />
            <Path d="M44.6 61.8 Q50.5 64.2 56.4 61.4 L56.1 63.2 Q50.5 66 45 63.4Z" fill={WHITE} />
            <Path d="M46 66.4 Q50.5 64 55 66 Q53.5 69.2 50.5 69.2 Q47.4 69 46 66.4Z" fill={TONGUE} />
          </>
        ) : spec.expr === 'cool'
          ? <Path d="M45.5 63 Q51.5 65.2 57 61" stroke={MOUTH} strokeWidth={2.4} strokeLinecap="round" fill="none" />
          : <Path d="M44.5 62 Q50.5 66.6 56.5 61.6" stroke={MOUTH} strokeWidth={2.4} strokeLinecap="round" fill="none" />}

        {/* front hair */}
        <FrontHair kind={frontHair} hair={hair} hi={hairHi} long={longBack} />

        {/* glasses */}
        {spec.glasses === 'round' ? (
          <G>
            {[43, 57].map((x) => <Circle key={x} cx={x} cy={49} r={6.9} fill={WHITE} fillOpacity={0.12} stroke={INK} strokeWidth={2.1} />)}
            <Path d="M49.9 48.4 Q50 47 50.1 48.4" stroke={INK} strokeWidth={2} />
            <Path d="M36.1 48 L30.5 47 M63.9 48 L69.5 47" stroke={INK} strokeWidth={2} strokeLinecap="round" />
          </G>
        ) : spec.glasses === 'sun' ? (
          <G>
            <Rect x={35} y={43.5} width={14.2} height={11} rx={5} fill={INK} />
            <Rect x={50.8} y={43.5} width={14.2} height={11} rx={5} fill={INK} />
            <Rect x={48} y={46} width={4} height={2.2} rx={1.1} fill={INK} />
            <Path d="M38 46.5 L42.5 51.5 M53.8 46.5 L58.3 51.5" stroke={WHITE} strokeOpacity={0.35} strokeWidth={2} strokeLinecap="round" />
            <Path d="M35.5 47.5 L30.5 46.6 M64.5 47.5 L69.5 46.6" stroke={INK} strokeWidth={2} strokeLinecap="round" />
          </G>
        ) : null}

        {/* hats */}
        {spec.hat === 'pipo' ? (
          <G>
            <Path d="M27 40 Q27 8.5 50 8 Q73 8.5 73 40Z" fill={PIPO} />
            <Path d="M60 10.5 Q73 16 73 40 L64 40 Q66 20 60 10.5Z" fill={PIPO_SHADE} />
            <Path d="M28.6 23.5 Q50 17.5 71.4 23.5 L72 28 Q50 22 28 28Z" fill={WHITE} />
            <Rect x={25} y={33} width={50} height={10} rx={5} fill={WHITE} />
            <Rect x={25} y={39} width={50} height={4} rx={2} fill="#DCE4EE" />
            <Circle cx={50} cy={6.5} r={7} fill={WHITE} />
            <Circle cx={52.5} cy={8.5} r={3.2} fill="#DCE4EE" />
          </G>
        ) : spec.hat === 'cap' ? (
          <G>
            <Path d="M28 38 Q28 12 50 12 Q72 12 72 38Z" fill={TOPS[0]} />
            <Path d="M60 14 Q72 19 72 38 L64 38 Q66 22 60 14Z" fill={tint(TOPS[0], 0.2)} />
            <Path d="M48 35 L86 36.5 Q89.5 40.5 85 42 L48 41.5Z" fill={tint(TOPS[0], 0.25)} />
            <Circle cx={50} cy={12.5} r={2.4} fill={tint(TOPS[0], 0.25)} />
          </G>
        ) : spec.hat === 'band' ? (
          <G>
            <Path d="M28.5 30 Q50 24.5 71.5 30 L71.5 37 Q50 31.5 28.5 37Z" fill={AMBER} />
            <Path d="M28.5 34.8 Q50 29.3 71.5 34.8 L71.5 37 Q50 31.5 28.5 37Z" fill={AMBER_SHADE} />
            <Rect x={70} y={29} width={10} height={4.6} rx={2.3} fill={AMBER} transform="rotate(18 70 31)" />
            <Rect x={70} y={31.5} width={8} height={4.6} rx={2.3} fill={AMBER_SHADE} transform="rotate(48 70 33)" />
          </G>
        ) : spec.hat === 'panda' ? (
          <G>
            <Circle cx={31} cy={14} r={7.6} fill={INK} />
            <Circle cx={69} cy={14} r={7.6} fill={INK} />
            <Path d="M27 40 Q27 8 50 8 Q73 8 73 40Z" fill={WHITE} />
            <Path d="M60 10.5 Q73 16 73 40 L64 40 Q66 20 60 10.5Z" fill="#D9E2EB" />
            <Rect x={25} y={33} width={50} height={9} rx={4.5} fill="#D9E2EB" />
            <Path d="M33.5 9.6 Q36 8 38 10" stroke="#4A5161" strokeWidth={1.8} strokeLinecap="round" fill="none" />
          </G>
        ) : null}
      </Svg>
    </View>
  );
}

function FrontHair({ kind, hair, hi, long }: { kind: AvatarSpec['hair']; hair: string; hi: string; long: boolean }) {
  switch (kind) {
    case 'buzz':
      return <Path d="M29 38 Q29 20.5 50 20 Q71 20.5 71 38 Q64 30.5 50 30.5 Q36 30.5 29 38Z" fill={hair} />;
    case 'short':
      return <>
        <Path d="M27 42 Q25 15 50 14 Q75 15 73 42 Q71 31 63 28 Q53 34 41 29 Q31 31 27 42Z" fill={hair} />
        <Path d="M38 20 Q44 16.5 51 17" stroke={hi} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      </>;
    case 'spiky':
      return <>
        <Path d="M27 42 L27 25 L33 17 L37 21.5 L42 10 L48 18.5 L54 7 L59 17.5 L66 11 L70 21 L73 25 L73 42 Q66 31 50 30 Q34 31 27 42Z" fill={hair} stroke={hair} strokeWidth={3} strokeLinejoin="round" />
        <Path d="M44 17 L47.5 21.5" stroke={hi} strokeWidth={2.2} strokeLinecap="round" />
      </>;
    case 'curly':
      return <>{[[31, 35, 8.5], [36, 24.5, 9], [45, 18, 9.5], [56, 18, 9.5], [64.5, 24.5, 9], [69.5, 35, 8.5], [50.5, 26, 9]].map(([x, y, r]) => <Circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={hair} />)}
        <Path d="M41 15 Q44.5 12.5 48 13.5" stroke={hi} strokeWidth={2.2} strokeLinecap="round" fill="none" /></>;
    case 'bun':
      return <>
        <Circle cx={50} cy={10} r={8.5} fill={hair} />
        <Path d="M28 40 Q27 17 50 16.5 Q73 17 72 40 Q62 28 50 29 Q38 28 28 40Z" fill={hair} />
        <Path d="M46 6.5 Q49 4.5 52.5 5.5" stroke={hi} strokeWidth={2.2} strokeLinecap="round" fill="none" />
      </>;
    case 'long':
      return <>
        <Path d="M28 42 Q28 17.5 50 17 Q72 17.5 72 42 Q66 30 56 28 Q46 33 36 30 Q30 34 28 42Z" fill={hair} />
        <Path d="M39 21.5 Q45 18.5 51.5 19" stroke={hi} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      </>;
    case 'bob':
      return <>
        <Path d="M28 41 Q27.5 16.5 50 16 Q72.5 16.5 72 41 L72 36.5 Q50 31.5 28 36.5Z" fill={hair} />
        <Path d="M38 21 Q44 18 51 18.5" stroke={hi} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      </>;
    default:
      return long ? null : <Path d="M37 28 Q41 25.5 45 26" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={2.2} strokeLinecap="round" fill="none" />;
  }
}
