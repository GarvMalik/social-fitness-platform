import { Redirect, Stack } from 'expo-router';
import { closeModal } from '@/lib/nav';
import { IconButton } from '@/components/Button';
import { copy } from '@/copy/en';
import { useAuth } from '@/lib/auth';
import { typeStyle, useTheme } from '@/theme';
import ProfileSetup from '@/features/profile/ProfileSetup';
import type { Api } from '@/data/api';
import { useOutboxSync } from '@/lib/workoutOutbox';

/** Sends workouts finished offline once the connection is back. Renders nothing. */
function OutboxSync({ api }: { api: Api }) {
  useOutboxSync(api);
  return null;
}

export default function AppLayout() {
  const { api, profile } = useAuth();
  const { color } = useTheme();
  if (!api) return <Redirect href="/sign-in" />;
  if (!profile) return <ProfileSetup />;
  const modal = { presentation: 'modal' as const, headerShown: true, title: '', headerLeft: () => <IconButton icon="x" label={copy.common.close} tone="filled" size={36} onPress={closeModal} /> };
  return (
    <>
    <OutboxSync api={api} />
    <Stack
      screenOptions={{
        headerShadowVisible: false, headerStyle: { backgroundColor: color.bg }, headerTintColor: color.accent,
        headerTitleStyle: { ...typeStyle('headline'), color: color.text } as never, contentStyle: { backgroundColor: color.bg },
        headerBackButtonDisplayMode: 'minimal', title: '',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="check-in" options={{ ...modal, headerShown: false }} />
      <Stack.Screen name="camera" options={{ presentation: 'fullScreenModal', headerShown: false, animation: 'fade', contentStyle: { backgroundColor: '#000' } }} />
      <Stack.Screen name="check-in-done" options={{ presentation: 'fullScreenModal', headerShown: false, animation: 'fade' }} />
      <Stack.Screen name="workout/index" options={{ presentation: 'modal', headerShown: false, contentStyle: { backgroundColor: color.bg } }} />
      <Stack.Screen name="workout/start" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="workout/add" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="workout/new-exercise" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="workout/exercise" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="workout/finish" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="report" options={modal} />
      <Stack.Screen name="join" options={modal} />
      <Stack.Screen name="group/new" options={modal} />
      <Stack.Screen name="group/[id]/season-new" options={modal} />
      <Stack.Screen name="group/[id]/commitment" options={modal} />
      <Stack.Screen name="group/[id]/invite" options={modal} />
    </Stack>
    </>
  );
}
