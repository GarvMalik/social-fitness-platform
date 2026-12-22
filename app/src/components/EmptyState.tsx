import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { radius, space, useTheme } from '@/theme';
import { Text } from './Text';
import { Panda, useMascot, type PandaMood } from './Panda';

/** Loose threads waiting to be woven: the empty-state illustration. Gaps look calm, never broken. */
function Threads() {
  const { color, memberColors } = useTheme();
  const rows = [0, 1, 2, 3];
  return (
    <Svg width={168} height={88} viewBox="0 0 168 88" aria-hidden>
      {[24, 60, 96, 132].map((x) => <Rect key={x} x={x} y={0} width={3} height={88} rx={1.5} fill={color.divider} />)}
      {rows.map((r) => (
        <Rect key={r} x={r % 2 ? 30 : 8} y={8 + r * 20} width={r % 2 ? 120 : 92} height={9} rx={4.5} fill={memberColors[(r * 3) % memberColors.length]} opacity={r === 3 ? 0.35 : 0.9} />
      ))}
    </Svg>
  );
}

/**
 * Empty state. `art` picks Panu's mood (docs/product/RIVE.md); with Panu switched off it falls back to the woven threads.
 * Pass `art={false}` for no illustration at all.
 */
export function EmptyState({ title, body, action, art = 'idle' }: { title: string; body: string; action?: ReactNode; art?: PandaMood | false }) {
  const { color } = useTheme();
  const mascot = useMascot();
  return (
    <View style={[styles.box, { borderColor: color.divider }]}>
      {art ? (mascot ? <Panda mood={art} size={104} /> : <Threads />) : null}
      <View style={{ gap: space[2], alignItems: 'center' }}>
        <Text variant="title2" align="center">{title}</Text>
        <Text color="textSecondary" align="center">{body}</Text>
      </View>
      {action ? <View style={{ alignSelf: 'stretch', gap: space[2] }}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: space[5], padding: space[6], borderRadius: radius.xl, borderWidth: 1.5, borderStyle: 'dashed' },
});
