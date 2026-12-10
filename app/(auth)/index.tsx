import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';

export default function Auth() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) router.replace('/(tabs)');
    });
    return () => subscription.unsubscribe();
  }, [router]);

  async function submit() {
    if (!email.trim() || password.length < 6) {
      Alert.alert('Check your details', 'Enter an email and a password with at least 6 characters.');
      return;
    }
    if (signup && !name.trim()) {
      Alert.alert('Add your name', 'Please enter your full name to create an account.');
      return;
    }

    setBusy(true);
    try {
      if (signup) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() } },
        });
        if (error) throw error;
        if (data.session) {
          router.replace('/(tabs)');
        } else {
          Alert.alert(
            'Account created',
            'Your account was created, but this Supabase project is still asking for email confirmation. Please disable Confirm email in Supabase Auth settings, then try signing in.'
          );
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        if (data.session) router.replace('/(tabs)');
      }
    } catch (e: any) {
      Alert.alert('Authentication failed', e?.message ?? 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.page}>
      <View style={s.content}>
        <Text style={s.brand}>STREETFIX</Text>
        <Text style={s.title}>{signup ? 'Create your account' : 'Welcome back'}</Text>
        <Text style={s.copy}>Help your community report and resolve local infrastructure problems.</Text>
        {signup && <TextInput style={s.input} placeholder="Full name" value={name} onChangeText={setName} />}
        <TextInput style={s.input} placeholder="Email address" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <TextInput style={s.input} placeholder="Password (minimum 6 characters)" secureTextEntry value={password} onChangeText={setPassword} />
        <Pressable style={[s.button, busy && s.disabled]} onPress={submit} disabled={busy}>
          <Text style={s.buttonText}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}</Text>
        </Pressable>
        <Pressable onPress={() => setSignup(!signup)} disabled={busy}>
          <Text style={s.toggle}>{signup ? 'Already have an account? Sign in' : 'New to StreetFix? Create an account'}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f5f8f5', justifyContent: 'center', padding: 24 },
  content: { gap: 16 },
  brand: { color: '#16845b', fontWeight: '900', letterSpacing: 3 },
  title: { fontSize: 32, fontWeight: '900', color: '#14251d' },
  copy: { fontSize: 15, lineHeight: 22, color: '#64736b', marginBottom: 12 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#dce5de', borderRadius: 12, padding: 15, fontSize: 16 },
  button: { backgroundColor: '#16845b', padding: 17, borderRadius: 13, alignItems: 'center', marginTop: 8 },
  disabled: { opacity: 0.65 },
  buttonText: { color: '#fff', fontWeight: '800' },
  toggle: { color: '#16845b', fontWeight: '700', textAlign: 'center', marginTop: 8 },
});
