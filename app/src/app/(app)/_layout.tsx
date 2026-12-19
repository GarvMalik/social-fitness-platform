import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { useTheme } from '@/theme';
import ProfileSetup from '@/features/profile/ProfileSetup';

export default function AppLayout() {
  const { session, profile } = useAuth();
  const { color } = useTheme();
  if (!session) return <Redirect href="/sign-in" />;
  if (!profile) return <ProfileSetup />;
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false, headerStyle: { backgroundColor: color.bg }, headerTintColor: color.accent,
        headerTitleStyle: { color: color.text }, contentStyle: { backgroundColor: color.bg }, headerBackButtonDisplayMode: 'minimal',
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="group/new" options={{ title: '', presentation: 'modal' }} />
      <Stack.Screen name="join" options={{ title: '', presentation: 'modal' }} />
      <Stack.Screen name="group/[id]" options={{ title: '' }} />
      <Stack.Screen name="avatar" options={{ title: '', presentation: 'modal' }} />
    </Stack>
  );
}
