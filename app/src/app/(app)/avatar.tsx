import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { CharacterSvg } from '@/characters/CharacterSvg';
import {
  TABS, asAvatarConfig, avatarSvg, blockedReason, checkAvatar, defaultAvatar, randomAvatar,
  type AvatarConfig, type Option, type Section,
} from '@/characters/avatar';
import { useApi, useAuth } from '@/lib/auth';
import { errorMessage } from '@/lib/errors';
import { closeModal } from '@/lib/nav';
import { copy } from '@/copy/en';
import { minTouchTarget, radius, space, useTheme } from '@/theme';

const t = copy.avatar;

/** Avatar builder (docs/characters/AVATAR_SYSTEM.md). Stores part ids only; never asks for gender, age or ability. */
export default function AvatarBuilder() {
  const api = useApi();
  const { profile, refreshProfile } = useAuth();
  const saved = asAvatarConfig(profile?.avatar);
  const [cfg, setCfg] = useState<AvatarConfig>(saved ?? defaultAvatar());
  const [tab, setTab] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const check = useMemo(() => checkAvatar(cfg), [cfg]);
  const preview = useMemo(() => avatarSvg(cfg, 168, 'smile'), [cfg]);

  async function save(next: AvatarConfig | null) {
    setBusy(true); setError(null);
    try {
      await api.setAvatar(next);
    } catch (e) {
      setBusy(false);
      return setError(errorMessage(e));
    }
    await refreshProfile();
    setBusy(false);
    closeModal();
  }

  return (
    <Screen footer={<>
      <Button label={t.save} onPress={() => save(cfg)} loading={busy} disabled={!check.valid} />
      {saved ? <Button label={t.useInitials} variant="quiet" onPress={() => save(null)} disabled={busy} /> : null}
    </>}>
      <Text variant="title1">{t.title}</Text>
      <Text color="textSecondary">{t.lead}</Text>

      <View style={styles.preview}>
        <View accessible accessibilityRole="image" accessibilityLabel={describe(cfg)}>
          <CharacterSvg xml={preview} size={168} />
        </View>
        <Button label={t.surprise} variant="secondary" onPress={() => setCfg(randomAvatar())} />
      </View>
      {check.warnings.some((w) => w.rule === 'R-QA-001' || w.rule === 'R-QA-002')
        ? <Text variant="footnote" color="textSecondary" accessibilityLiveRegion="polite">{t.lowContrast}</Text> : null}
      {error ? <Text color="error" accessibilityRole="alert">{error}</Text> : null}

      <View style={styles.tabs} accessibilityRole="tablist">
        {TABS.map((tb, i) => <Tab key={tb.title} label={tb.title} active={i === tab} onPress={() => setTab(i)} />)}
      </View>

      {TABS[tab]!.sections.filter((s) => !s.showIf || s.showIf(cfg)).map((s) => (
        <SectionPicker key={s.key} section={s} cfg={cfg} onPick={(id) => setCfg({ ...cfg, [s.key]: id })} />
      ))}
    </Screen>
  );
}

function SectionPicker({ section, cfg, onPick }: { section: Section; cfg: AvatarConfig; onPick: (id: string) => void }) {
  const current = cfg[section.key];
  const reasons = section.options.map((o) => (o.id === current ? null : blockedReason(cfg, section.key, o.id)));
  const note = reasons.find(Boolean);
  return (
    <View style={{ gap: space[2] }}>
      <Text variant="headline" accessibilityRole="header">{section.title}</Text>
      <View style={styles.grid}>
        {section.options.map((o, i) => (
          section.kind === 'swatch'
            ? <Swatch key={o.id} option={o} selected={o.id === current} blocked={!!reasons[i]} onPress={() => onPick(o.id)} />
            : <ShapeTile key={o.id} option={o} cfg={{ ...cfg, [section.key]: o.id }} zoom={section.zoom} selected={o.id === current} blocked={!!reasons[i]} onPress={() => onPick(o.id)} />
        ))}
      </View>
      {note ? <Text variant="footnote" color="textSecondary">{note}</Text> : null}
    </View>
  );
}

function ShapeTile({ option, cfg, zoom, selected, blocked, onPress }: { option: Option; cfg: AvatarConfig; zoom?: boolean; selected: boolean; blocked: boolean; onPress: () => void }) {
  const { color } = useTheme();
  const xml = useMemo(() => avatarSvg(cfg, 64, undefined, zoom), [cfg, zoom]);
  return (
    <Pressable
      accessibilityRole="radio" accessibilityLabel={option.label} accessibilityState={{ checked: selected, disabled: blocked }}
      disabled={blocked} onPress={onPress}
      style={({ pressed }) => [styles.tile, { borderColor: selected ? color.accent : color.divider, backgroundColor: color.surface }, pressed && { opacity: 0.75 }, blocked && { opacity: 0.35 }]}
    >
      <View style={styles.thumb}><CharacterSvg xml={xml} size={64} /></View>
      <Text variant="caption" numberOfLines={1} color={selected ? 'accent' : 'textSecondary'}>{option.label}</Text>
    </Pressable>
  );
}

function Swatch({ option, selected, blocked, onPress }: { option: Option; selected: boolean; blocked: boolean; onPress: () => void }) {
  const { color } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio" accessibilityLabel={option.label} accessibilityState={{ checked: selected, disabled: blocked }}
      disabled={blocked} onPress={onPress}
      style={[styles.swatchHit, blocked && { opacity: 0.35 }]}
    >
      <View style={[styles.swatchRing, { borderColor: selected ? color.accent : 'transparent' }]}>
        <View style={[styles.swatch, { backgroundColor: option.color, borderColor: color.borderStrong }]} />
      </View>
    </Pressable>
  );
}

function Tab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const { color } = useTheme();
  return (
    <Pressable
      accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: active }} onPress={onPress}
      style={[styles.tab, { backgroundColor: active ? color.accent : 'transparent', borderColor: active ? color.accent : color.borderStrong }]}
    >
      <Text variant="callout" color={active ? 'onAccent' : 'text'}>{label}</Text>
    </Pressable>
  );
}

/** Spoken description for screen readers: the visible choices in words. */
function describe(cfg: AvatarConfig) {
  const label = (key: string) => TABS.flatMap((tb) => tb.sections).find((s) => s.key === key)?.options.find((o) => o.id === cfg[key as keyof AvatarConfig])?.label;
  const bits = [label('hair') && `${label('hair')} hair`, cfg.headwear !== 'hw-none' && label('headwear'), cfg.glasses !== 'gl-none' && `${label('glasses')} glasses`, label('outfit')];
  return t.preview(bits.filter(Boolean).join(', '));
}

const styles = StyleSheet.create({
  preview: { alignItems: 'center', gap: space[3] },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  tab: { minHeight: minTouchTarget, paddingHorizontal: space[4], borderRadius: radius.full, borderWidth: 1.5, justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  tile: { width: 84, alignItems: 'center', gap: space[1], paddingVertical: space[2], borderWidth: 2, borderRadius: radius.md },
  thumb: { width: 64, height: 64, borderRadius: radius.full, overflow: 'hidden' },
  swatchHit: { width: minTouchTarget, height: minTouchTarget, alignItems: 'center', justifyContent: 'center' },
  swatchRing: { padding: 2, borderWidth: 2.5, borderRadius: radius.full },
  swatch: { width: 32, height: 32, borderRadius: radius.full, borderWidth: StyleSheet.hairlineWidth },
});
