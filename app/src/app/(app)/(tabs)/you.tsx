import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Avatar } from '@/components/Avatar';
import { ActivityIcon, Icon } from '@/components/Icon';
import { Button } from '@/components/Button';
import { ListRow, RowGroup, Section } from '@/components/Section';
import { DemoBanner } from '@/components/Header';
import { confirm } from '@/components/Feedback';
import { activityLine } from '@/components/FeedCard';
import { useApi, useAuth } from '@/lib/auth';
import { useQuery } from '@/data/query';
import { monthYear } from '@/lib/format';
import { BodyMap } from '@/components/BodyMap';
import { BadgeGrid } from '@/components/GameParts';
import { Card } from '@/components/Card';
import { useGameUi, usePrefs } from '@/lib/prefs';
import { Panda } from '@/components/Panda';
import { YourLifts } from '@/components/WorkoutParts';
import { copy } from '@/copy/en';
import { radius, space, useTheme } from '@/theme';

const t = copy.you;

export default function You() {
  const api = useApi();
  const { profile, signOut, mode } = useAuth();
  const { color } = useTheme();
  const stats = useQuery(() => api.myStats(), [api]);
  const history = useQuery(() => api.feed({ userId: api.userId, limit: 8 }), [api]);
  const progress = useQuery(() => api.myProgress(), [api]);
  const ui = useGameUi();
  const [prefs] = usePrefs();
  const s = stats.data;
  const pr = progress.data;
  const earned = pr?.badges.filter((b) => b.earned).length ?? 0;

  return (
    <Screen edges={['top']} onRefresh={() => { stats.reload(); history.reload(); progress.reload(); }} refreshing={stats.refreshing}>
      <DemoBanner />
      <View style={styles.profile}>
        <Pressable
          accessibilityRole="button" accessibilityLabel={profile?.avatar ? t.editAvatar : t.makeAvatar} onPress={() => router.push('/avatar')}
          style={({ pressed }) => pressed && { opacity: 0.8 }}
        >
          <Avatar name={profile?.display_name ?? '?'} colorIndex={profile?.color_index ?? 0} avatar={profile?.avatar} size={88} />
          <View style={[styles.editBadge, { backgroundColor: color.accent, borderColor: color.bg }]}><Icon name="edit-2" size={14} color="onAccent" /></View>
        </Pressable>
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Text variant="title1">{profile?.display_name}</Text>
          {s?.firstCheckIn ? <Text variant="footnote" color="textSecondary">{t.since(monthYear(s.firstCheckIn))}</Text> : null}
        </View>
        <Button label={profile?.avatar ? t.editAvatar : t.makeAvatar} variant="secondary" size="sm" icon="smile" onPress={() => router.push('/avatar')} />
      </View>

      <Section eyebrow={t.stats}>
        <View style={styles.stats}>
          {[
            { label: t.thisMonth, value: s?.checkInsThisMonth },
            { label: t.weeksMet, value: s?.weeksMet },
            { label: t.total, value: s?.checkInsTotal },
          ].map((x) => (
            <View key={x.label} accessible accessibilityLabel={`${x.label}: ${x.value ?? '—'}`} style={[styles.stat, { backgroundColor: color.surface, borderColor: color.divider }]}>
              <Text variant="stat">{x.value ?? '–'}</Text>
              <Text variant="caption" color="textSecondary">{x.label}</Text>
            </View>
          ))}
        </View>
      </Section>

      <Section eyebrow={copy.game.body.week}>
        <Card>
          <BodyMap heat={pr?.weekHeat ?? {}} size={170} />
          {pr && Object.keys(pr.weekHeat).length === 0 ? <Text variant="footnote" color="textSecondary" align="center">{copy.game.body.weekEmpty}</Text> : null}
        </Card>
      </Section>

      <YourLifts />

      {ui.badges && pr ? (
        <Section eyebrow={`${copy.game.badges.title} · ${copy.game.badges.earned(earned, pr.badges.length)}`} hint={copy.game.badges.lead}>
          <BadgeGrid badges={pr.badges} />
        </Section>
      ) : null}

      <Section eyebrow={t.history}>
        {(history.data ?? []).length === 0 ? (
          <Text color="textSecondary">{t.noHistory}</Text>
        ) : (
          <RowGroup>
            {history.data!.map((a) => (
              <ListRow
                key={a.id} title={copy.checkIn.types[a.activity_type]} subtitle={activityLine(a).split(' · ').slice(1).join(' · ')}
                value={a.visibility === 'private' ? copy.feed.private : a.counted.length ? copy.feed.counted : undefined}
                leading={<View style={[styles.glyph, { backgroundColor: color.surfaceMuted }]}><ActivityIcon type={a.activity_type} size={20} color="textSecondary" /></View>}
                onPress={() => router.push({ pathname: '/activity/[id]', params: { id: a.id } })}
              />
            ))}
          </RowGroup>
        )}
      </Section>

      <Section eyebrow={t.settings}>
        <RowGroup>
          <ListRow icon="user" title={t.profile} onPress={() => router.push('/settings/profile')} />
          <ListRow icon="sliders" title={copy.game.settings.title} value={ui.calm ? copy.game.calm.title : undefined} onPress={() => router.push('/settings/game')} />
          <ListRow leading={<Panda mood="idle" size={30} interactive={false} />} title={copy.panu.meet} value={prefs.mascot ? undefined : copy.common.off} onPress={() => router.push('/settings/panu')} />
          <ListRow icon="bell" title={t.notifications} onPress={() => router.push('/settings/notifications')} />
          <ListRow icon="shield" title={t.privacy} onPress={() => router.push('/settings/privacy')} />
          <ListRow icon="info" title={t.about} onPress={() => router.push('/settings/about')} />
        </RowGroup>
        <RowGroup>
          <ListRow icon="log-out" title={mode === 'demo' ? t.exitDemo : t.signOut} destructive chevron={false}
            onPress={async () => { if (mode === 'demo' || (await confirm(`${t.signOut}?`, t.signOut, false))) await signOut(); }} />
        </RowGroup>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profile: { alignItems: 'center', gap: space[3], paddingTop: space[4] },
  stats: { flexDirection: 'row', gap: space[2] },
  stat: { flex: 1, padding: space[3], borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, gap: 2 },
  editBadge: { position: 'absolute', right: 0, bottom: 0, width: 28, height: 28, borderRadius: radius.full, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  glyph: { width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
