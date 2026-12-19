import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, AccessibilityInfo, Animated, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, space, useTheme } from '@/theme';
import { copy } from '@/copy/en';
import { errorMessage } from '@/lib/errors';
import { Text } from './Text';
import { Icon, type IconName } from './Icon';
import { Button } from './Button';
import { LinkButton } from './Section';
import { Panda, useMascot } from './Panda';
import { useReducedMotion } from '@/lib/motion';

// ---------------------------------------------------------------- toast

type Toast = { id: number; message: string; icon?: IconName; action?: { label: string; onPress: () => void } };
const ToastContext = createContext<(t: Omit<Toast, 'id'>) => void>(() => {});

/** Short, non-blocking confirmation at the bottom. Announced to screen readers. Optional undo-style action. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const [opacity] = useState(() => new Animated.Value(0));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();
  const { color } = useTheme();

  const show = useCallback((t: Omit<Toast, 'id'>) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ ...t, id: Date.now() });
    AccessibilityInfo.announceForAccessibility?.(t.message);
    Animated.timing(opacity, { toValue: 1, duration: 160, useNativeDriver: Platform.OS !== 'web' }).start();
    timer.current = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 220, useNativeDriver: Platform.OS !== 'web' }).start(() => setToast(null));
    }, t.action ? 5000 : 2600);
  }, [opacity]);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast ? (
        <Animated.View pointerEvents="box-none" style={[styles.toastWrap, { bottom: insets.bottom + 96, opacity }]}>
          <View accessibilityLiveRegion="polite" style={[styles.toast, { backgroundColor: color.text }]}>
            {toast.icon ? <Icon name={toast.icon} size="md" color={color.bg} /> : null}
            <Text variant="callout" style={{ color: color.bg, flex: 1 }}>{toast.message}</Text>
            {toast.action ? <LinkButton label={toast.action.label} onPress={() => { toast.action!.onPress(); setToast(null); }} color="accentSubtle" /> : null}
          </View>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

// ---------------------------------------------------------------- confirm

/** Native alert on iOS/Android, window.confirm on web (React Native Web's Alert has no buttons). */
export function confirm(message: string, confirmLabel: string, destructive = true): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(globalThis.confirm?.(message) ?? false);
  return new Promise((resolve) => {
    Alert.alert('', message, [
      { text: copy.common.cancel, style: 'cancel', onPress: () => resolve(false) },
      { text: confirmLabel, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) });
  });
}

// ---------------------------------------------------------------- loading / error

/**
 * Loading. Quick loads show nothing for a moment (no flash); longer ones get Panu jogging on the spot, or a
 * spinner when Panu is off or motion is reduced.
 */
export function Loading({ label = copy.common.loading }: { label?: string }) {
  const { color } = useTheme();
  const mascot = useMascot();
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  useEffect(() => { const id = setTimeout(() => setVisible(true), 280); return () => clearTimeout(id); }, []);
  return (
    <View style={styles.center} accessibilityLabel={label} accessibilityRole="progressbar">
      {!visible ? null : mascot && !reduced ? (
        <View style={{ alignItems: 'center', gap: space[2] }}>
          <Panda mood="run" size={76} interactive={false} />
          <Text variant="footnote" color="textSecondary">{copy.panu.loading}</Text>
        </View>
      ) : <ActivityIndicator color={color.accent} accessibilityLabel={label} />}
    </View>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { color } = useTheme();
  const mascot = useMascot();
  return (
    <View style={[styles.center, { gap: space[4] }]} accessibilityRole="alert">
      {mascot ? <Panda mood="think" size={88} /> : <View style={[styles.errIcon, { backgroundColor: color.surfaceMuted }]}><Icon name="cloud-off" size="lg" color="textSecondary" /></View>}
      <Text color="textSecondary" align="center">{errorMessage(error) === copy.errors.generic ? copy.errors.loadFailed : errorMessage(error)}</Text>
      <Button label={copy.common.retry} variant="secondary" size="sm" onPress={onRetry} />
    </View>
  );
}

/** Inline banner for a failed action (not a whole-screen error). */
export function InlineError({ message }: { message: string | null }) {
  const { color } = useTheme();
  if (!message) return null;
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.inline, { backgroundColor: color.errorSubtle }]}>
      <Icon name="alert-circle" size="md" color="error" />
      <Text variant="callout" style={{ flex: 1 }}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toastWrap: { position: 'absolute', left: space[4], right: space[4], alignItems: 'center' },
  toast: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[4], paddingVertical: space[3], borderRadius: radius.lg, maxWidth: 520, width: '100%' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space[8], minHeight: 200 },
  errIcon: { width: 56, height: 56, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  inline: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], borderRadius: radius.md },
});
