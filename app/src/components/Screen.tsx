import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { layout, space, useTheme } from '@/theme';

type Props = { children: ReactNode; footer?: ReactNode; scroll?: boolean };

/** Screen frame: safe areas, standard margins, max content width, keyboard avoidance, thumb-zone footer. */
export function Screen({ children, footer, scroll = true }: Props) {
  const { color } = useTheme();
  const body = <View style={styles.content}>{children}</View>;
  return (
    <SafeAreaView edges={['top', 'bottom']} style={[styles.root, { backgroundColor: color.bg }]}>
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">{body}</ScrollView> : body}
        {footer ? <View style={[styles.footer, { borderTopColor: color.divider }]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1 },
  content: { flexGrow: 1, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center', padding: layout.screenMargin, gap: space[6] },
  footer: { width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center', paddingHorizontal: layout.screenMargin, paddingVertical: space[3], gap: space[2], borderTopWidth: StyleSheet.hairlineWidth },
});
