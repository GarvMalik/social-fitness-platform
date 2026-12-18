import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { layout, space, useTheme } from '@/theme';

type Props = {
  children: ReactNode;
  /** Pinned to the bottom, in the thumb zone. */
  footer?: ReactNode;
  scroll?: boolean;
  /** Safe-area edges. Screens under a native header or above the tab bar drop 'top' or 'bottom'. */
  edges?: Edge[];
  gap?: number;
  onRefresh?: () => void;
  refreshing?: boolean;
};

/** Screen frame: safe areas, standard margins, max content width, keyboard avoidance, thumb-zone footer. */
export function Screen({ children, footer, scroll = true, edges = ['top', 'bottom'], gap = space[6], onRefresh, refreshing = false }: Props) {
  const { color } = useTheme();
  const body = <View style={[styles.content, { gap }]}>{children}</View>;
  return (
    <SafeAreaView edges={edges} style={[styles.root, { backgroundColor: color.bg }]}>
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled"
            refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={color.accent} /> : undefined}
          >
            {body}
          </ScrollView>
        ) : body}
        {footer ? <View style={[styles.footer, { borderTopColor: color.divider, backgroundColor: color.bg }]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: space[8] },
  content: { flexGrow: 1, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center', padding: layout.screenMargin },
  footer: { width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center', paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2], borderTopWidth: StyleSheet.hairlineWidth },
});
