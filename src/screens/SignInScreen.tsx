// FILE: src/screens/Auth/SignInScreen.tsx
import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { colors } from '../theme/colors';
import {GradientButton} from '../components/GradientButton';
import { useAuth } from '../state/AuthContext';

export default function SignInScreen({ navigation }: any) {
  const { signIn } = useAuth();
  const [identifier, setIdentifier] = useState(''); // username or email
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = useMemo(
    () => identifier.trim().length > 0 && password.length > 0 && !submitting,
    [identifier, password, submitting]
  );

  const onSubmit = useCallback(async () => {
    setError(null);
    try {
      setSubmitting(true);
      await signIn(identifier.trim(), password);
      // RootNavigator will swap to App on success
    } catch (e: any) {
      setError(e.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  }, [identifier, password]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <View style={si.container}>
        <Text style={si.title}>Welcome back</Text>

        <Text style={si.label}>Username or Email</Text>
        <TextInput
          autoCapitalize="none"
          autoCorrect={false}
          value={identifier}
          onChangeText={setIdentifier}
          placeholder="your_name or you@example.com"
          placeholderTextColor={colors.textMuted}
          style={si.input}
          returnKeyType="next"
        />

        <Text style={si.label}>Password</Text>
        <TextInput
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          placeholderTextColor={colors.textMuted}
          style={si.input}
          returnKeyType="go"
          onSubmitEditing={() => { if (canSubmit) onSubmit(); }}
        />

        {error ? <Text style={si.error}>{error}</Text> : null}

        <GradientButton
          title={submitting ? 'Signing in…' : 'Sign In'}
          onPress={onSubmit}
          disabled={!canSubmit}
          style={{ marginTop: 12 }}
        />

        <Pressable onPress={() => navigation.replace('SignUp')} style={{ marginTop: 18 }}>
          <Text style={{ color: colors.textSecondary }}>
            New here? <Text style={{ color: colors.navIconActive }}>Create an account</Text>
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const si = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 44, backgroundColor: colors.background },
  title: { color: colors.textHigh, fontSize: 28, fontWeight: '800', marginBottom: 24 },
  label: { color: colors.textSecondary, fontSize: 14, marginTop: 14, marginBottom: 6 },
  input: { backgroundColor: colors.surface, color: colors.textHigh, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  error: { color: colors.gradientB_end, marginTop: 12, textAlign: 'center' },
});
