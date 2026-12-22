import { Redirect, Stack } from 'expo-router';
import { Platform } from 'react-native';
import { goBack } from '@/lib/nav';
import { IconButton } from '@/components/Button';
import { copy } from '@/copy/en';
import { useAuth } from '@/lib/auth';
import { photo, typeStyle, useTheme } from '@/theme';
import ProfileSetup from '@/features/profile/ProfileSetup';
import type { Api } from '@/data/api';
import { useOutboxSync } from '@/lib/workoutOutbox';
import { useLiveHeartbeat } from '@/lib/live';

/** Background work for the signed-in app: offline workouts and the live-training heartbeat. Renders nothing. */
function Background({ api }: { api: Api }) {
  useOutboxSync(api);
  useLiveHeartbeat(api);
  return null;
}

export default function AppLayout() {
  const { api, profile } = useAuth();
  const { color } = useTheme();
  if (!api) return <Redirect href="/sign-in" />;
  if (!profile) return <ProfileSetup />;
  // Modals with a header get a close button that also works when opened directly (it then goes to the parent).
  const modal = ({ route }: { route: { name: string; params?: object } }) => ({
    presentation: 'modal' as const, headerShown: true, title: '',
    headerLeft: () => <IconButton icon="x" label={copy.common.close} tone="filled" size={36} onPress={() => goBack(route.name, (route.params ?? {}) as Record<string, unknown>)} />,
  });
  return (
    <>
    <Background api={api} />
    <Stack
      screenOptions={({ route }) => ({
        headerShadowVisible: false, headerStyle: { backgroundColor: color.bg }, headerTintColor: color.accent,
        headerTitleStyle: { ...typeStyle('headline'), color: color.text } as never, contentStyle: { backgroundColor: color.bg },
        headerBackButtonDisplayMode: 'minimal', title: '',
        // Our own back button on every pushed screen: the built-in one disappears when there is no history
        // (after a refresh, from a link, or after a replace). Swipe-back on iOS still works.
        headerLeft: () => (
          <IconButton icon={Platform.OS === 'ios' ? 'chevron-left' : 'arrow-left'} label={copy.common.back}
            onPress={() => goBack(route.name, (route.params ?? {}) as Record<string, unknown>)} />
        ),
      })}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="check-in" options={{ ...modal, headerShown: false }} />
      <Stack.Screen name="camera" options={{ presentation: 'fullScreenModal', headerShown: false, animation: 'fade', contentStyle: { backgroundColor: photo.black } }} />
      <Stack.Screen name="check-in-done" options={{ presentation: 'fullScreenModal', headerShown: false, animation: 'fade' }} />
      <Stack.Screen name="workout/index" options={{ presentation: 'modal', headerShown: false, contentStyle: { backgroundColor: color.bg } }} />
      <Stack.Screen name="workout/start" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="workout/add" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="workout/new-exercise" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="workout/exercise" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="workout/finish" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="track/index" options={{ presentation: 'modal', headerShown: false, contentStyle: { backgroundColor: color.bg } }} />
      <Stack.Screen name="track/finish" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="avatar" options={modal} />
      <Stack.Screen name="report" options={modal} />
      <Stack.Screen name="share/[id]" options={modal} />
      <Stack.Screen name="join" options={modal} />
      <Stack.Screen name="group/new" options={modal} />
      <Stack.Screen name="group/[id]/season-new" options={modal} />
      <Stack.Screen name="group/[id]/commitment" options={modal} />
      <Stack.Screen name="group/[id]/invite" options={modal} />
    </Stack>
    </>
  );
}
