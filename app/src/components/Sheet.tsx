import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { minTouchTarget, radius, space, useTheme } from '@/theme';
import { copy } from '@/copy/en';
import { tap } from '@/lib/haptics';
import { Text } from './Text';
import { Icon, type IconName } from './Icon';

export type SheetAction = { label: string; icon: IconName; onPress: () => void; destructive?: boolean };

/** Bottom sheet with a list of actions (a cross-platform action sheet). Backdrop tap or Cancel closes it. */
export function ActionSheet({ visible, title, header, actions, onClose }: { visible: boolean; title: string; header?: ReactNode; actions: SheetAction[]; onClose: () => void }) {
  const { color } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable accessibilityRole="button" accessibilityLabel={copy.common.close} onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: color.scrim }]} />
      <View style={styles.wrap} pointerEvents="box-none">
        <View accessibilityViewIsModal style={[styles.panel, { backgroundColor: color.surface, paddingBottom: insets.bottom + space[3] }]}>
          <View style={[styles.grabber, { backgroundColor: color.divider }]} />
          {header}
          <Text variant="footnote" color="textSecondary" align="center" accessibilityRole="header">{title}</Text>
          <View style={{ gap: space[1] }}>
            {actions.map((a) => (
              <Pressable key={a.label} accessibilityRole="button" onPress={() => { tap(); onClose(); a.onPress(); }}
                style={({ pressed }) => [styles.action, pressed && { backgroundColor: color.surfaceMuted }]}>
                <Icon name={a.icon} size="md" color={a.destructive ? 'error' : 'text'} />
                <Text color={a.destructive ? 'error' : 'text'}>{a.label}</Text>
              </Pressable>
            ))}
            <Pressable accessibilityRole="button" onPress={onClose} style={({ pressed }) => [styles.action, styles.cancel, { borderColor: color.divider }, pressed && { backgroundColor: color.surfaceMuted }]}>
              <Text variant="headline" color="accent" align="center" style={{ flex: 1 }}>{copy.common.cancel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  panel: { width: '100%', maxWidth: 560, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: space[4], gap: space[3] },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3 },
  action: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: minTouchTarget + 4, paddingHorizontal: space[3], borderRadius: radius.md },
  cancel: { borderTopWidth: StyleSheet.hairlineWidth, marginTop: space[1], borderRadius: 0 },
});
