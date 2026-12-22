import { useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { LogoMark } from '@/components/Logo';
import { PandaSays } from '@/components/Mascot';
import { supabase, isConfigured } from '@/lib/supabase';
import { demoAvailable, useAuth } from '@/lib/auth';
import { errorMessage } from '@/lib/errors';
import { isEmail } from '@/lib/validation';
import { copy } from '@/copy/en';
import { minTouchTarget, radius, space, useTheme } from '@/theme';

const t = copy.signIn;

export default function SignIn() {
  const { color } = useTheme();
  const { enterDemo } = useAuth();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [over16, setOver16] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [ageError, setAgeError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function sendCode() {
    const emailOk = isEmail(email);
    setError(emailOk ? null : copy.errors.email);
    setAgeError(over16 ? null : copy.errors.age);
    setFormError(null);
    if (!emailOk || !over16) return;
    setBusy(true);
    const { error: e } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true } });
    setBusy(false);
    if (e) return setFormError(errorMessage(e));
    setStep('code');
  }

  async function verify() {
    setError(null); setBusy(true);
    const { error: e } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
    setBusy(false);
    if (e) setError(copy.errors.code);
    // On success the auth listener updates the session and the layout redirects.
  }

  if (step === 'code') {
    return (
      <Screen footer={<>
        <Button label={t.verify} onPress={verify} loading={busy} disabled={code.trim().length !== 6} />
        <Button label={t.changeEmail} variant="quiet" onPress={() => { setStep('email'); setCode(''); setError(null); }} />
      </>}>
        <LogoMark size={44} />
        <Text variant="title1">{t.codeTitle}</Text>
        <Text color="textSecondary">{t.codeLead(email.trim())}</Text>
        <TextField
          label={t.code} value={code} onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))}
          keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" autoFocus
          error={error} onSubmitEditing={verify}
        />
      </Screen>
    );
  }

  const demo = demoAvailable ? <Button label={t.demo} variant="quiet" icon="eye" onPress={enterDemo} accessibilityHint={t.demoHint} /> : null;

  if (!isConfigured) {
    return (
      <Screen footer={demo}>
        <LogoMark size={56} />
        <Text variant="title1">{copy.setup.title}</Text>
        <Text color="textSecondary">{copy.setup.body}</Text>
      </Screen>
    );
  }

  return (
    <Screen footer={<><Button label={t.send} onPress={sendCode} loading={busy} />{demo}</>}>
      <View style={{ gap: space[4] }}>
        <View style={styles.brand}>
          <LogoMark size={44} />
          <Text variant="title2">{copy.appName}</Text>
        </View>
        <PandaSays mood="wave" text={copy.panu.signIn} size={92} />
        <Text variant="hero">{t.title}</Text>
        <Text color="textSecondary">{t.lead}</Text>
      </View>
      <View style={[styles.points, { backgroundColor: color.surface, borderColor: color.divider }]}>
        {t.points.map((p) => (
          <View key={p.text} style={styles.point}>
            <View style={[styles.pointIcon, { backgroundColor: color.accentSubtle }]}><Icon name={p.icon} size="md" color="accent" /></View>
            <Text variant="callout" style={{ flex: 1 }}>{p.text}</Text>
          </View>
        ))}
      </View>
      <TextField
        label={t.email} value={email} onChangeText={setEmail} helper={t.emailHelper}
        keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress"
        error={error} onSubmitEditing={sendCode}
      />
      <Pressable
        accessible={false} // the Switch below carries the role, label and state; the row just enlarges the tap area
        onPress={() => { setOver16((v) => !v); setAgeError(null); }} style={[styles.row, { minHeight: minTouchTarget }]}
      >
        <Text style={{ flex: 1 }}>{t.ageConfirm}</Text>
        <Switch
          value={over16} onValueChange={(v) => { setOver16(v); setAgeError(null); }} accessibilityLabel={t.ageConfirm}
          trackColor={{ true: color.accent, false: color.borderStrong }} thumbColor={color.surface}
        />
      </Pressable>
      {ageError ? <Text variant="footnote" color="error" accessibilityRole="alert" accessibilityLiveRegion="polite">{ageError}</Text> : null}
      {formError ? <Text color="error" accessibilityRole="alert" accessibilityLiveRegion="polite">{formError}</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  points: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, padding: space[4], gap: space[3] },
  point: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  pointIcon: { width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
