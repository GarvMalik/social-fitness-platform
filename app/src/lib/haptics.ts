import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

// Haptics are a nicety: never let a missing engine (web, simulators) throw.
const native = Platform.OS === 'ios' || Platform.OS === 'android';

/** Light tap for presses and selection changes. */
export function tap() {
  if (native) Haptics.selectionAsync().catch(() => {});
}

/** Confirms a completed check-in (design direction 6.5). */
export function success() {
  if (native) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}
