import Svg, { Rect } from 'react-native-svg';
import { useTheme } from '@/theme';

/**
 * Talkoot mark: three weft threads woven through one warp thread on a rounded square. Each thread passes
 * over or under the warp, the season-weave idea in miniature: individual threads making one cloth.
 */
export function LogoMark({ size = 40 }: { size?: number }) {
  const { color, memberColors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <Rect x={0} y={0} width={40} height={40} rx={11} fill={color.accent} />
      <Rect x={17} y={6} width={6} height={28} rx={3} fill={color.onAccent} opacity={0.9} />
      <Rect x={7} y={9.5} width={26} height={5} rx={2.5} fill={memberColors[6] ?? color.celebrate} />
      <Rect x={7} y={17.5} width={26} height={5} rx={2.5} fill={color.celebrate} />
      <Rect x={17} y={16.5} width={6} height={7} rx={3} fill={color.onAccent} opacity={0.9} />
      <Rect x={7} y={25.5} width={26} height={5} rx={2.5} fill={memberColors[4] ?? color.celebrate} />
    </Svg>
  );
}
