import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Avatar, Logo, MailRow } from '../components/ui';
import { MewCat } from '../components/MewCat';
import { account } from '../data';
import { colors, ui } from '../theme';
import type { Mail, MailFilter, Screen } from '../types';

const chips: { id: MailFilter; label: string; icon: string }[] = [
  { id: 'recent', label: 'Recent', icon: 'time-outline' },
  { id: 'unread', label: 'Unread', icon: 'mail-unread-outline' },
  { id: 'important', label: 'Important', icon: 'flame' },
  { id: 'starred', label: 'Starred', icon: 'star-outline' },
  { id: 'all', label: 'All', icon: 'layers-outline' },
];

export function HomeScreen(props: {
  mails: Mail[];
  filter: MailFilter;
  setFilter: (f: MailFilter) => void;
  query: string;
  setQuery: (q: string) => void;
  folderLabel: string;
  openMail: (m: Mail) => void;
  toggleStar: (id: string) => void;
  go: (s: Screen) => void;
  toast: (t: string) => void;
  unreadCount: number;
  onBackFolder: () => void;
  onCompose: () => void;
}) {
  const { mails, filter, setFilter, query, setQuery, go, toast } = props;
  return (
    <ScrollView style={ui.screen} contentContainerStyle={ui.scroll} showsVerticalScrollIndicator={false}>
      <View style={[ui.row, { gap: 10 }]}>
        {props.folderLabel !== 'Inbox' ? (
          <Pressable onPress={props.onBackFolder} accessibilityLabel="Back to Inbox" hitSlop={8}
            style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chevron-back" size={22} color={colors.deep} />
          </Pressable>
        ) : null}
        <Logo size={44} />
        <Text style={[ui.h1, { flex: 1 }]}>Post Office</Text>
        <Pressable onPress={() => go('notifications')} style={s.bell} accessibilityLabel="Notifications">
          <Ionicons name="notifications-outline" size={25} color={colors.ink} />
          {props.unreadCount > 0 ? <View style={s.bellDot} /> : null}
        </Pressable>
        <Pressable onPress={() => go('settings')} accessibilityLabel="Account">
          <Avatar name={account.name} size={46} color="#312e81" photo />
        </Pressable>
      </View>

      <View style={[ui.row, s.search]}>
        <Ionicons name="search" size={21} color={colors.purple} />
        <TextInput
          value={query} onChangeText={setQuery} placeholder="Search mail..."
          placeholderTextColor={colors.muted}
          style={{ flex: 1, fontSize: 15.5, color: colors.ink, paddingVertical: 4 }}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={8}><Ionicons name="close-circle" size={20} color={colors.muted} /></Pressable>
        ) : null}
        <Pressable onPress={() => go('folders')} hitSlop={8} accessibilityLabel="Smart filters">
          <Ionicons name="options-outline" size={23} color={colors.purple} />
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 9, paddingVertical: 4 }}>
        {chips.map((c) => {
          const active = filter === c.id;
          return (
            <Pressable key={c.id} onPress={() => setFilter(c.id)} style={[s.chip, active && s.chipActive]}>
              <Ionicons name={c.icon as never} size={17} color={active ? '#fff' : c.id === 'important' ? '#f97316' : c.id === 'starred' ? '#f59e0b' : colors.purple} />
              <Text style={{ fontWeight: '800', fontSize: 13.5, color: active ? '#fff' : colors.ink }}>{c.label}</Text>
              {c.id === 'unread' && props.unreadCount > 0 ? (
                <View style={s.count}><Text style={s.countText}>{props.unreadCount}</Text></View>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={[ui.row, { marginTop: 16, marginBottom: 4 }]}>
        <Ionicons name="mail-open-outline" size={24} color={colors.ink} />
        <Text style={[ui.h2, { flex: 1, marginLeft: 8, fontSize: 21 }]}>
          {props.folderLabel === 'Inbox' ? 'Recent Mail' : props.folderLabel}
        </Text>
        <Pressable onPress={() => { setFilter('all'); toast('Showing all mail'); }} style={ui.row}>
          <Text style={{ color: colors.purple, fontWeight: '900', fontSize: 15 }}>View All</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.ink} />
        </Pressable>
      </View>

      <View style={[ui.card, { paddingVertical: 6, paddingHorizontal: 10 }]}>
        {mails.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 34, gap: 8 }}>
            <MewCat size={54} />
            <Text style={ui.h2}>No mail here</Text>
            <Text style={ui.muted}>Try another filter or search.</Text>
          </View>
        ) : mails.map((mail, i) => (
          <View key={mail.id}>
            <MailRow mail={mail} onPress={() => props.openMail(mail)} onStar={() => props.toggleStar(mail.id)} />
            {i < mails.length - 1 ? <View style={s.divider} /> : null}
          </View>
        ))}
      </View>

      <LinearGradient colors={['#f5d0fe', '#ddd6fe', '#fbcfe8']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.hero}>
        <View style={s.heroMail}>
          <Ionicons name="mail" size={54} color="#c084fc" />
        </View>
        <Text style={{ fontWeight: '900', color: colors.deep, fontSize: 16 }}>MewHub Mail · Post Office</Text>
        <Text style={{ color: colors.muted, fontSize: 13 }}>{account.email}</Text>
      </LinearGradient>

      <View style={[ui.card, ui.row, { justifyContent: 'space-around', paddingVertical: 14 }]}>
        {([
          ['home', 'create-outline', 'Compose'],
          ['calendar', 'calendar-outline', 'Calendar'],
          ['meet', 'videocam-outline', 'Meet'],
          ['tasks', 'checkbox-outline', 'Tasks'],
        ] as [Screen, string, string][]).map(([screen, icon, label]) => (
          <Pressable key={label} onPress={() => label === 'Compose' ? props.onCompose() : go(screen)} style={{ alignItems: 'center', gap: 5, width: 68 }}>
            <Ionicons name={icon as never} size={25} color={colors.purple} />
            <Text style={{ fontWeight: '800', fontSize: 13, color: colors.ink }}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  bell: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  bellDot: { position: 'absolute', top: 7, right: 8, width: 10, height: 10, borderRadius: 5, backgroundColor: '#f97316', borderWidth: 2, borderColor: colors.bg },
  search: {
    marginTop: 16, backgroundColor: '#f3eaff', borderWidth: 1, borderColor: colors.line,
    borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, gap: 10,
  },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff',
    borderWidth: 1, borderColor: colors.line, borderRadius: 15,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  chipActive: { backgroundColor: colors.purple, borderColor: colors.purple },
  count: { backgroundColor: colors.purple, borderRadius: 9, paddingHorizontal: 6, paddingVertical: 1 },
  countText: { color: '#fff', fontSize: 11, fontWeight: '900' },
  divider: { height: 1, backgroundColor: '#f1e9ff', marginLeft: 76 },
  hero: { borderRadius: 24, alignItems: 'center', paddingVertical: 24, marginTop: 16, marginBottom: 14, gap: 4 },
  heroMail: {
    width: 104, height: 76, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.55)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
});
