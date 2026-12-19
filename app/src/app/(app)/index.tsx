import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Avatar } from '@/components/Avatar';
import { Panda } from '@/components/Panda';
import { features } from '@/lib/features';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { errorMessage } from '@/lib/errors';
import { fetchMyGroups, useFocusedQuery } from '@/lib/groups';
import { copy } from '@/copy/en';
import { minTouchTarget, space, useTheme } from '@/theme';

const t = copy.home;

export default function Home() {
  const { session, profile } = useAuth();
  const { color } = useTheme();
  const load = useCallback(() => fetchMyGroups(session!.user.id), [session]);
  const { data: groups, error, loading, reload } = useFocusedQuery(load);
  const [promptDismissed, setPromptDismissed] = useState(false);
  const showAvatarPrompt = features.characters && !!profile && !profile.avatar && !promptDismissed;

  return (
    <Screen footer={<>
      <Button label={t.create} onPress={() => router.push('/group/new')} />
      <Button label={t.join} variant="secondary" onPress={() => router.push('/join')} />
    </>}>
      <View style={styles.header}>
        {profile && features.characters ? (
          <Pressable
            accessibilityRole="button" accessibilityLabel={t.editAvatar} onPress={() => router.push('/avatar')}
            hitSlop={(minTouchTarget - 40) / 2} style={({ pressed }) => pressed && { opacity: 0.75 }}
          >
            <Avatar name={profile.display_name} colorIndex={profile.color_index} avatar={profile.avatar} />
          </Pressable>
        ) : null}
        <Text variant="title1" style={{ flex: 1 }}>{t.title}</Text>
        <Button label={t.signOut} variant="quiet" onPress={() => supabase.auth.signOut()} />
      </View>
      {profile ? <Text color="textSecondary">Hei, {profile.display_name}</Text> : null}

      {showAvatarPrompt ? (
        <Card>
          <View style={styles.row}>
            <Panda expression="happy" size={72} />
            <Text style={{ flex: 1 }}>{t.avatarPrompt}</Text>
          </View>
          <View style={styles.promptActions}>
            <Button label={t.avatarLater} variant="quiet" onPress={() => setPromptDismissed(true)} />
            <Button label={t.avatarMake} variant="secondary" onPress={() => router.push('/avatar')} />
          </View>
        </Card>
      ) : null}

      {loading && !groups ? <ActivityIndicator color={color.accent} accessibilityLabel="Loading groups" /> : null}
      {error ? (
        <View style={{ gap: space[2] }}>
          <Text color="error" accessibilityRole="alert">{errorMessage(error)}</Text>
          <Button label="Try again" variant="secondary" onPress={reload} />
        </View>
      ) : null}
      {groups && groups.length === 0 ? (
        <View style={styles.empty}>
          <Panda expression="neutral" size={140} />
          <Text color="textSecondary" style={{ textAlign: 'center' }}>{t.empty}</Text>
        </View>
      ) : null}

      <View style={{ gap: space[3] }}>
        {groups?.map((g) => (
          <Card key={g.id} onPress={() => router.push(`/group/${g.id}`)} accessibilityLabel={`${g.name}, ${t.members(g.member_count)}`}>
            <View style={styles.row}>
              <Avatar name={g.name} colorIndex={g.color_index} />
              <View style={{ flex: 1 }}>
                <Text variant="headline">{g.name}</Text>
                <Text variant="footnote" color="textSecondary">{t.members(g.member_count)}</Text>
              </View>
            </View>
          </Card>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  empty: { alignItems: 'center', gap: space[4], paddingVertical: space[4] },
  promptActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: space[2], marginTop: space[2] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
});
