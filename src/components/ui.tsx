import React from 'react';
import { Image, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, ui } from '../theme';
import type { Mail, Screen } from '../types';
import { MewCat } from './MewCat';

export function Logo({ size = 42 }: { size?: number }) {
  return (
    <LinearGradient colors={['#ec4899', '#7c3aed']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={{ width: size, height: size, borderRadius: size * 0.32, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name="mail" size={size * 0.55} color="#fff" />
    </LinearGradient>
  );
}

export function Avatar({ name, size = 44, color = colors.purple, photo }: { name: string; size?: number; color?: string; photo?: boolean }) {
  if (photo) {
    return <Image source={require('../../assets/rasel.jpg')} style={{ width: size, height: size, borderRadius: size * 0.3 }} resizeMode="cover" accessibilityLabel={name} />;
  }
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.3, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#fff', fontWeight: '900', fontSize: size * 0.36 }}>{initials}</Text>
    </View>
  );
}

export function ScreenHeader({ title, onBack, right }: { title: string; onBack: () => void; right?: React.ReactNode }) {
  return (
    <View style={[ui.row, { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8, gap: 12 }]}>
      <Pressable onPress={onBack} style={s.iconBtn} accessibilityLabel="Back">
        <Ionicons name="chevron-back" size={22} color={colors.deep} />
      </Pressable>
      <Text style={[ui.h1, { flex: 1, fontSize: 23 }]}>{title}</Text>
      {right}
    </View>
  );
}

export function MailRow({ mail, onPress, onStar }: { mail: Mail; onPress: () => void; onStar: () => void }) {
  return (
    <Pressable onPress={onPress} style={[ui.row, s.mailRow]}>
      <View style={[s.dot, { backgroundColor: mail.unread ? colors.purple : 'transparent' }]} />
      {mail.sender === 'Apple' ? (
        <View style={[s.brand, { backgroundColor: '#f3f4f6' }]}>
          <Ionicons name="logo-apple" size={24} color="#111827" />
        </View>
      ) : mail.sender === 'Google' ? (
        <View style={[s.brand, { backgroundColor: '#fff', borderWidth: 1, borderColor: colors.line }]}>
          <Text style={{ fontSize: 22, fontWeight: '900', color: '#4285f4' }}>G</Text>
        </View>
      ) : (
        <View style={[s.brand, { backgroundColor: mail.color }]}>
          <Text style={{ color: '#fff', fontWeight: '900', fontSize: 19 }}>{mail.initial}</Text>
        </View>
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={[ui.row, { gap: 5 }]}>
          <Text numberOfLines={1} style={{ fontSize: 16, fontWeight: mail.unread ? '900' : '700', color: colors.ink, flexShrink: 1 }}>
            {mail.sender}
          </Text>
          {mail.verified ? <Ionicons name="checkmark-circle" size={16} color={colors.purple} /> : null}
          {mail.attachment ? <Ionicons name="attach" size={15} color={colors.muted} /> : null}
        </View>
        <Text numberOfLines={1} style={{ fontSize: 13.5, fontWeight: mail.unread ? '800' : '600', color: colors.ink, marginTop: 2 }}>
          {mail.subject}
        </Text>
        <Text numberOfLines={1} style={{ fontSize: 12.5, color: colors.muted, marginTop: 1 }}>
          {mail.preview}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 7 }}>
        <Text style={{ fontSize: 13, fontWeight: '700', color: colors.ink }}>{mail.time}</Text>
        <Pressable onPress={onStar} hitSlop={10} accessibilityLabel="Star mail">
          <Ionicons name={mail.starred ? 'star' : 'star-outline'} size={21} color={mail.starred ? '#f59e0b' : colors.ink} />
        </Pressable>
      </View>
    </Pressable>
  );
}

export function BottomNav({ screen, go, onCompose }: { screen: Screen; go: (s: Screen) => void; onCompose: () => void }) {
  const activeTab: Screen = ['home', 'folders', 'ai', 'more'].includes(screen) ? screen : 'home';
  const item = (id: Screen, icon: string, label: string) => (
    <Pressable key={id} onPress={() => go(id)} accessibilityLabel={label} style={[s.navItem, activeTab === id && s.navActive]}>
      {id === 'ai'
        ? <MewCat size={27} />
        : <Ionicons name={icon as never} size={24} color={activeTab === id ? colors.purple : colors.ink} />}
      <Text style={{ fontSize: 11.5, fontWeight: '800', color: activeTab === id ? colors.purple : colors.ink }}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={s.navWrap}>
      {item('home', 'home', 'Home')}
      {item('folders', 'folder-outline', 'Folders')}
      <Pressable onPress={onCompose} style={s.composeFab} accessibilityLabel="Compose">
        <LinearGradient colors={['#ec4899', '#7c3aed']} style={s.fabGrad}>
          <Ionicons name="create" size={27} color="#fff" />
        </LinearGradient>
      </Pressable>
      {item('ai', 'sparkles', 'AI Agent')}
      {item('more', 'grid', 'More')}
    </View>
  );
}

export function Toast({ text }: { text: string }) {
  if (!text) return null;
  return (
    <View style={s.toast} pointerEvents="none">
      <Ionicons name="checkmark-circle" size={18} color="#4ade80" />
      <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13.5 }}>{text}</Text>
    </View>
  );
}

export function ToggleRow({ icon, title, sub, value, onChange }: {
  icon: string; title: string; sub: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <View style={[ui.row, { gap: 12, paddingVertical: 12 }]}>
      <View style={s.toggleIcon}><Ionicons name={icon as never} size={20} color={colors.purple} /></View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '800', color: colors.ink, fontSize: 15 }}>{title}</Text>
        <Text style={ui.muted}>{sub}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.purple, false: '#ddd6fe' }} thumbColor="#fff" />
    </View>
  );
}

const s = StyleSheet.create({
  iconBtn: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  mailRow: { gap: 10, paddingVertical: 13, paddingHorizontal: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  brand: { width: 46, height: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  navWrap: {
    position: 'absolute', left: 14, right: 14, bottom: 16, height: 76, borderRadius: 26,
    backgroundColor: '#fff', borderWidth: 1, borderColor: colors.line,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 8,
    shadowColor: '#7c3aed', shadowOpacity: 0.16, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 6,
  },
  navItem: { alignItems: 'center', justifyContent: 'center', gap: 3, width: 58, height: 58, borderRadius: 18 },
  navActive: { backgroundColor: colors.soft },
  composeFab: { width: 64, height: 64, borderRadius: 32, marginTop: -26 },
  fabGrad: { flex: 1, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  toast: {
    position: 'absolute', left: 22, right: 22, bottom: 104, backgroundColor: '#1e1033',
    borderRadius: 16, paddingVertical: 13, paddingHorizontal: 16, flexDirection: 'row',
    alignItems: 'center', gap: 9, zIndex: 50,
  },
  toggleIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
});
