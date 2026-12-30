import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Avatar, Logo } from '../components/ui';
import { MewCat } from '../components/MewCat';
import { account } from '../data';
import { colors, ui } from '../theme';

export function SignInScreen(props: { onSignIn: () => void; toast: (t: string) => void }) {
  const [email, setEmail] = useState(account.email);
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const valid = email.includes('@') && password.length >= 4;
  const submit = () => {
    if (!valid) { props.toast('Enter your email and password'); return; }
    props.onSignIn();
  };
  return (
    <ScrollView style={ui.screen} contentContainerStyle={[ui.scroll, { paddingBottom: 40 }]} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={['#4c1d95', '#7c3aed', '#ec4899']} style={{ borderRadius: 28, padding: 26, alignItems: 'center', marginTop: 24 }}>
        <Logo size={56} />
        <Text style={{ color: '#fff', fontSize: 27, fontWeight: '900', marginTop: 14 }}>Post Office</Text>
        <Text style={{ color: '#ede9fe', marginTop: 4 }}>MewHub Mail · rasel@mewhub.com</Text>
        <View style={{ marginTop: 16 }}><MewCat size={64} /></View>
      </LinearGradient>
      <View style={[ui.card, { marginTop: 18, gap: 12 }]}>
        <View style={[ui.row, { gap: 12 }]}>
          <Avatar name={account.name} size={52} photo />
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '900', fontSize: 17, color: colors.ink }}>{account.name}</Text>
            <Text style={ui.muted}>Welcome back to your Post Office</Text>
          </View>
        </View>
        <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"
          placeholder="Email" placeholderTextColor={colors.muted} style={ui.input} />
        <View style={[ui.row, ui.input, { paddingVertical: 0 }]}>
          <TextInput value={password} onChangeText={setPassword} secureTextEntry={!show}
            placeholder="Password" placeholderTextColor={colors.muted}
            style={{ flex: 1, fontSize: 15, color: colors.ink, paddingVertical: 12 }}
            onSubmitEditing={submit} />
          <Pressable onPress={() => setShow(!show)} hitSlop={8} accessibilityLabel="Show password">
            <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={22} color={colors.purple} />
          </Pressable>
        </View>
        <Pressable onPress={submit} style={[ui.primaryBtn, { opacity: valid ? 1 : 0.55 }]}>
          <Text style={ui.primaryText}>Sign in</Text>
        </Pressable>
        <Pressable onPress={() => props.toast('Password reset link sent to ' + email)} hitSlop={8}>
          <Text style={{ color: colors.purple, fontWeight: '800', textAlign: 'center' }}>Forgot password?</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
