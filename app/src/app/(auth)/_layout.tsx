import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/lib/auth';

export default function AuthLayout() {
  const { api } = useAuth();
  if (api) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
