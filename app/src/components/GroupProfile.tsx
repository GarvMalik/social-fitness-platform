import { Pressable, StyleSheet, View } from 'react-native';
import { FOCUSES, type GroupFocus } from '@/data/game';
import type { GroupVisibility } from '@/data/types';
import { copy } from '@/copy/en';
import { tap } from '@/lib/haptics';
import { minTouchTarget, radius, space, useTheme } from '@/theme';
import { Chip } from './Controls';
import { Icon } from './Icon';
import { Text } from './Text';
import { TextField } from './TextField';

const v = copy.visibility;

/** Private / public as two radio cards. */
export function VisibilityPicker({ value, onChange, disabled }: { value: GroupVisibility; onChange: (v: GroupVisibility) => void; disabled?: boolean }) {
  const { color } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={v.title} style={styles.row}>
      {(['private', 'public'] as const).map((k) => {
        const on = value === k;
        return (
          <Pressable key={k} accessibilityRole="radio" accessibilityState={{ checked: on, disabled }} accessibilityLabel={`${v[k].title}. ${v[k].body}`} disabled={disabled}
            onPress={() => { tap(); onChange(k); }}
            style={({ pressed }) => [styles.card, { minHeight: minTouchTarget, borderColor: on ? color.accent : color.divider, backgroundColor: on ? color.accentSubtle : color.surface }, pressed && { opacity: 0.85 }, disabled && { opacity: 0.5 }]}>
            <Icon name={k === 'private' ? 'lock' : 'globe'} size={22} color={on ? 'accent' : 'textSecondary'} />
            <Text variant="headline">{v[k].title}</Text>
            <Text variant="footnote" color="textSecondary">{v[k].body}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** What the group is about: main activity and a short description. Shown in Discover for public groups. */
export function GroupProfileFields({ focus, onFocus, description, onDescription }: {
  focus: GroupFocus; onFocus: (f: GroupFocus) => void; description: string; onDescription: (s: string) => void;
}) {
  return (
    <View style={{ gap: space[4] }}>
      <View style={{ gap: space[2] }}>
        <Text variant="footnote" color="textSecondary">{v.focus}</Text>
        <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel={v.focus}>
          {FOCUSES.map((f) => <Chip key={f} label={copy.focus[f]} selected={focus === f} onPress={() => onFocus(f)} />)}
        </View>
      </View>
      <TextField label={v.description} placeholder={v.descriptionPlaceholder} value={description} onChangeText={onDescription} maxLength={280} multiline style={{ minHeight: 76, textAlignVertical: 'top' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[2] },
  card: { flex: 1, gap: space[1], padding: space[3], borderRadius: radius.lg, borderWidth: 1.5 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
});
