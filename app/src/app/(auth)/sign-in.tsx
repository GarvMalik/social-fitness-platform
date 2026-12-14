import { useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { Button } from '@/components/Button';
import { supabase } from '@/lib/supabase';
import { errorMessage } from '@/lib/errors';
import { isEmail } from '@/lib/validation';
import { copy } from '@/copy/en';
import { minTouchTarget, space, useTheme } from '@/theme';

const t = copy.signIn;

export default function SignIn() {
  const { color } = useTheme();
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

  return (
    <Screen footer={<Button label={t.send} onPress={sendCode} loading={busy} />}>
      <View style={{ gap: space[2] }}>
        <Text variant="caption" color="accent">{copy.appName.toUpperCase()}</Text>
        <Text variant="title1">{t.title}</Text>
        <Text color="textSecondary">{t.lead}</Text>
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

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: space[3] } });
