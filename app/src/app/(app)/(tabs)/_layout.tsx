import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, space, useTheme } from '@/theme';
import { copy } from '@/copy/en';
import { Icon, type IconName } from '@/components/Icon';
import { Text } from '@/components/Text';
import { tap } from '@/lib/haptics';
import { WorkoutMiniBar } from '@/components/WorkoutParts';
import { TrackMiniBar } from '@/components/TrackParts';

const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: copy.tabs.home, icon: 'home' },
  activity: { label: copy.tabs.activity, icon: 'image' },
  groups: { label: copy.tabs.groups, icon: 'users' },
  you: { label: copy.tabs.you, icon: 'user' },
};

/**
 * Bottom navigation: four destinations and a raised "Check in" action in the middle, always in thumb reach
 * (design direction: one thumb, ten seconds). The action opens a modal; it is not a tab.
 */
function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { color } = useTheme();
  const insets = useSafeAreaInsets();
  const items = state.routes.map((route, index) => {
    const meta = TABS[route.name] ?? { label: route.name, icon: 'circle' as IconName };
    const focused = index === state.index;
    const onPress = () => {
      tap();
      const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!focused && !e.defaultPrevented) navigateToTab(route.key);
    };
    return (
      <Pressable key={route.key} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={meta.label} onPress={onPress} style={styles.item}>
        <View style={[styles.pill, focused && { backgroundColor: color.accentSubtle }]}>
          <Icon name={meta.icon} size={22} color={focused ? 'accent' : 'textSecondary'} />
        </View>
        <Text variant="caption" color={focused ? 'accent' : 'textSecondary'} style={{ fontWeight: focused ? '700' : '500' }} numberOfLines={1}>{meta.label}</Text>
      </Pressable>
    );
  });
  const action = (
    <View key="check-in" style={styles.item}>
      <Pressable
        accessibilityRole="button" accessibilityLabel={copy.tabs.checkIn} accessibilityHint="Log a session"
        onPress={() => { tap(); router.push('/check-in'); }}
        style={({ pressed }) => [styles.fab, { backgroundColor: color.accent, borderBottomColor: color.accentShade, borderBottomWidth: pressed ? 2 : 5, marginTop: pressed ? 3 : 0 }]}
      >
        <Icon name="plus" size={30} color="onAccent" />
      </Pressable>
    </View>
  );
  return (
    <View>
      {/* A workout in progress stays one tap away while you browse. */}
      <WorkoutMiniBar />
      <TrackMiniBar />
      <View style={[styles.bar, { backgroundColor: color.surface, borderTopColor: color.divider, paddingBottom: Math.max(insets.bottom, space[2]) }]}>
        <View accessibilityRole="tablist" style={styles.row}>{[...items.slice(0, 2), action, ...items.slice(2)]}</View>
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="activity" />
      <Tabs.Screen name="groups" />
      <Tabs.Screen name="you" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: space[2] },
  row: { flexDirection: 'row', alignItems: 'flex-start', maxWidth: 560, width: '100%', alignSelf: 'center' },
  item: { flex: 1, alignItems: 'center', gap: 2, minHeight: 48 },
  pill: { width: 56, height: 30, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  fab: { width: 60, height: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', marginTop: -2 },
});
