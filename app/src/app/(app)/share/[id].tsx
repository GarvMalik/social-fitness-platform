import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { CheckInShare } from '@/components/ShareCard';
import { EmptyState } from '@/components/EmptyState';
import { copy } from '@/copy/en';
import { closeModal } from '@/lib/nav';
import { space } from '@/theme';

/** A share card for one of your past check-ins (opened from its detail screen). */
export default function ShareCheckIn() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <Screen edges={['bottom']} gap={space[4]}>
      <CheckInShare activityId={id} onDone={closeModal} fallback={<EmptyState title={copy.activity.gone} body="" art="think" />} />
    </Screen>
  );
}
