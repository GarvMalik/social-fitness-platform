import { useCallback } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Avatar } from '@/components/Avatar';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { errorMessage } from '@/lib/errors';
import { fetchMyGroups, useFocusedQuery } from '@/lib/groups';
import { copy } from '@/copy/en';
import { space, useTheme } from '@/theme';

const t = copy.home;

export default function Home() {
  const { session, profile } = useAuth();
  const { color } = useTheme();
  const load = useCallback(() => fetchMyGroups(session!.user.id), [session]);
  const { data: groups, error, loading, reload } = useFocusedQuery(load);

  return (
    <Screen footer={<>
      <Button label={t.create} onPress={() => router.push('/group/new')} />
      <Button label={t.join} variant="secondary" onPress={() => router.push('/join')} />
    </>}>
      <View style={styles.header}>
        <Text variant="title1" style={{ flex: 1 }}>{t.title}</Text>
        <Button label={t.signOut} variant="quiet" onPress={() => supabase.auth.signOut()} />
      </View>
      {profile ? <Text color="textSecondary">Hei, {profile.display_name}</Text> : null}

      {loading && !groups ? <ActivityIndicator color={color.accent} accessibilityLabel="Loading groups" /> : null}
      {error ? (
        <View style={{ gap: space[2] }}>
          <Text color="error" accessibilityRole="alert">{errorMessage(error)}</Text>
          <Button label="Try again" variant="secondary" onPress={reload} />
        </View>
      ) : null}
      {groups && groups.length === 0 ? <Text color="textSecondary">{t.empty}</Text> : null}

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
  header: { flexDirection: 'row', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
});
