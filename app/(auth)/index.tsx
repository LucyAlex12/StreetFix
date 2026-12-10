import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';

export default function Auth() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) router.replace('/(tabs)');
    });
    return () => subscription.unsubscribe();
  }, [router]);

  function switchMode() {
    setError('');
    setNotice('');
    setResetMode(false);
    setNewPassword('');
    setConfirmPassword('');
    setResetOtp('');
    setOtpSent(false);
    setSignup(value => !value);
  }

  async function submit() {
    if (resetMode) {
      if (!otpSent) await sendRecoveryCode();
      else await updatePassword();
      return;
    }
    setError('');
    setNotice('');

    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Your password must be at least 6 characters.');
      return;
    }
    if (signup && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    setBusy(true);
    try {
      if (signup) {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: { data: { full_name: name.trim() } },
        });
        if (authError) throw authError;
        if (data.session) {
          router.replace('/(tabs)');
          return;
        }
        setNotice('Your account request was received, but Supabase is still requiring email confirmation. Confirm email must be switched off in the Supabase project settings before new accounts can sign in without email verification.');
      } else {
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });
        if (authError) throw authError;
        if (data.session) {
          router.replace('/(tabs)');
          return;
        }
        setError('Sign-in did not return a session. Please try again.');
      }
    } catch (e: any) {
      const message = String(e?.message ?? 'Please try again.');
      if (message.toLowerCase().includes('invalid login credentials')) {
        setError('Email or password is incorrect. Check both details, or use “Forgot password?” to reset your password.');
      } else if (message.toLowerCase().includes('already registered')) {
        setError('An account with this email already exists. Switch to Sign in, or reset your password.');
      } else if (message.toLowerCase().includes('rate limit')) {
        setError('Too many attempts in a short time. Please wait a minute and try again.');
      } else {
        setError(message);
      }
    } finally {
      setBusy(false);
    }
  }

  async function sendRecoveryCode() {
    setError('');
    setNotice('');
    if (!email.trim() || !email.includes('@')) {
      setError('Enter the email address linked to your account.');
      return;
    }
    setBusy(true);
    try {
      const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());
      if (recoveryError) throw recoveryError;
      setOtpSent(true);
      setNotice('If an account exists for this email, a password reset code has been sent. Check your inbox.');
    } catch (e: any) {
      setError(e?.message ?? 'Unable to send a reset code. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function updatePassword() {
    setError('');
    setNotice('');
    if (!/^\\d{6}$/.test(resetOtp.trim())) {
      setError('Enter the 6-digit code sent to your email.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Your new password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: resetOtp.trim(),
        type: 'recovery',
      });
      if (verifyError) throw verifyError;

      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) throw updateError;
      setNotice('Your password has been updated successfully. You can now sign in.');
      setResetMode(false);
      setOtpSent(false);
      setResetOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setPassword('');
    } catch (e: any) {
      setError(e?.message ?? 'Unable to update your password. Check the code and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.page}>
      <View style={s.content}>
        <Text style={s.brand}>STREETFIX</Text>
        <Text style={s.title}>{resetMode ? 'Set a new password' : signup ? 'Create your account' : 'Welcome back'}</Text>
        <Text style={s.copy}>Help your community report and resolve local infrastructure problems.</Text>

        {!resetMode && signup && (
          <TextInput
            style={s.input}
            placeholder="Full name"
            value={name}
            onChangeText={value => { setName(value); setError(''); }}
            autoCapitalize="words"
            editable={!busy}
          />
        )}
        <TextInput
          style={s.input}
          placeholder="Email address"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          value={email}
          onChangeText={value => { setEmail(value); setError(''); }}
          editable={!busy}
        />
        {!resetMode && <TextInput
          style={s.input}
          placeholder="Password (minimum 6 characters)"
          secureTextEntry
          value={password}
          onChangeText={value => { setPassword(value); setError(''); }}
          editable={!busy}
        />}

        {resetMode && otpSent && <TextInput
          style={s.input}
          placeholder="6-digit email verification code"
          keyboardType="number-pad"
          value={resetOtp}
          onChangeText={value => { setResetOtp(value); setError(''); }}
          editable={!busy}
        />}
        {resetMode && otpSent && <>
          <TextInput
            style={s.input}
            placeholder="New password (minimum 6 characters)"
            secureTextEntry
            value={newPassword}
            onChangeText={value => { setNewPassword(value); setError(''); }}
            editable={!busy}
          />
          <TextInput
            style={s.input}
            placeholder="Confirm new password"
            secureTextEntry
            value={confirmPassword}
            onChangeText={value => { setConfirmPassword(value); setError(''); }}
            editable={!busy}
          />
        </>}

        {!signup && !resetMode && (
          <Pressable onPress={() => { setError(''); setNotice(''); setResetMode(true); }} disabled={busy} hitSlop={8} style={s.forgotWrap}>
            <Text style={s.forgot}>Forgot password?</Text>
          </Pressable>
        )}

        {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
        {!!notice && <Text accessibilityRole="status" style={s.notice}>{notice}</Text>}

        <Pressable
          style={({ pressed }) => [s.button, (busy || pressed) && s.buttonPressed, busy && s.disabled]}
          onPress={submit}
          disabled={busy}
          accessibilityRole="button"
        >
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.buttonText}>{resetMode ? (otpSent ? 'Update password' : 'Send reset code') : signup ? 'Create account' : 'Sign in'}</Text>}
        </Pressable>

        <Pressable onPress={() => { if (resetMode) { setResetMode(false); setOtpSent(false); setResetOtp(''); setNewPassword(''); setConfirmPassword(''); setError(''); setNotice(''); } else switchMode(); }} disabled={busy} hitSlop={10} style={s.toggleButton} accessibilityRole="button">
          <Text style={s.toggle}>{resetMode ? 'Back to sign in' : signup ? 'Already have an account? Sign in' : 'New to StreetFix? Create an account'}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f5f8f5', justifyContent: 'center', padding: 24 },
  content: { gap: 16, width: '100%', maxWidth: 480, alignSelf: 'center' },
  brand: { color: '#16845b', fontWeight: '900', letterSpacing: 3 },
  title: { fontSize: 32, fontWeight: '900', color: '#14251d' },
  copy: { fontSize: 15, lineHeight: 22, color: '#64736b', marginBottom: 12 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#dce5de', borderRadius: 12, padding: 15, fontSize: 16, color: '#14251d' },
  forgotWrap: { alignSelf: 'flex-end', paddingVertical: 4 },
  forgot: { color: '#16845b', fontWeight: '700' },
  error: { color: '#b42318', backgroundColor: '#fff0ee', borderWidth: 1, borderColor: '#ffd2cc', borderRadius: 10, padding: 12, lineHeight: 20 },
  notice: { color: '#176b4a', backgroundColor: '#eaf6ef', borderWidth: 1, borderColor: '#cce8d6', borderRadius: 10, padding: 12, lineHeight: 20 },
  button: { backgroundColor: '#16845b', padding: 17, borderRadius: 13, alignItems: 'center', justifyContent: 'center', minHeight: 56, marginTop: 8 },
  buttonPressed: { opacity: 0.85 },
  disabled: { opacity: 0.65 },
  buttonText: { color: '#fff', fontWeight: '800' },
  toggleButton: { paddingVertical: 12, paddingHorizontal: 8, minHeight: 44, justifyContent: 'center' },
  toggle: { color: '#16845b', fontWeight: '700', textAlign: 'center' },
});
