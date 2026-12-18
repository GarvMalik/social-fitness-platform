import { Stack } from 'expo-router';
import { closeModal } from '@/lib/nav';
import { ProfileForm } from '@/features/profile/ProfileSetup';
import { useToast } from '@/components/Feedback';
import { useAuth } from '@/lib/auth';
import { invalidate } from '@/data/query';
import { copy } from '@/copy/en';

export default function ProfileSettings() {
  const { profile } = useAuth();
  const toast = useToast();
  return (
    <>
      <Stack.Screen options={{ title: copy.profile.editTitle }} />
      <ProfileForm
        initial={{ name: profile?.display_name ?? '', colorIndex: profile?.color_index ?? 0 }} submitLabel={copy.common.save}
        onDone={() => { invalidate(); toast({ message: copy.profile.saved, icon: 'check' }); closeModal(); }}
      />
    </>
  );
}
