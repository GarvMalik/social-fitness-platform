import Constants from 'expo-constants';
import { Stack } from 'expo-router';
import { View } from 'react-native';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Icon } from '@/components/Icon';
import { LogoMark } from '@/components/Logo';
import { copy } from '@/copy/en';
import { radius, space, useTheme } from '@/theme';

const t = copy.about;

export default function About() {
  const { color } = useTheme();
  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: t.title }} />
      <View style={{ alignItems: 'center', gap: space[3] }}>
        <LogoMark size={72} />
        <Text variant="title1">{copy.appName}</Text>
      </View>
      <Text>{t.body}</Text>
      <View style={{ gap: space[3] }}>
        {t.principles.map((p) => (
          <View key={p.title} style={{ flexDirection: 'row', gap: space[3], alignItems: 'center' }}>
            <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: color.accentSubtle, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={p.icon} size="md" color="accent" />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="headline">{p.title}</Text>
              <Text variant="footnote" color="textSecondary">{p.body}</Text>
            </View>
          </View>
        ))}
      </View>
      <Text variant="footnote" color="textTertiary" align="center">{t.version(Constants.expoConfig?.version ?? '1.0.0')}</Text>
    </Screen>
  );
}
