import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, ScreenHeader, ToggleRow } from '../components/ui';
import { account } from '../data';
import { colors, ui } from '../theme';
import type { MoreSection } from '../types';
import { load, save } from '../utils';

export interface SettingsState {
  notifications: boolean; smartFilters: boolean; aiSummary: boolean;
  readReceipts: boolean; signature: boolean; twoFactor: boolean;
}

export function SettingsScreen(props: {
  back: () => void;
  settings: SettingsState;
  setSettings: (s: SettingsState) => void;
  openMore: (s: MoreSection) => void;
  toast: (t: string) => void;
  signOut: () => void;
}) {
  const { settings, setSettings, toast } = props;
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState(() => load('profile', { name: account.name, signature: 'Md Rasel · rasel@mewhub.com' }));
  const set = (key: keyof SettingsState) => (value: boolean) => {
    setSettings({ ...settings, [key]: value });
    toast('Setting saved');
  };
  return (
    <View style={ui.screen}>
      <ScreenHeader title="Settings" onBack={props.back} />
      <ScrollView contentContainerStyle={[ui.scroll, { paddingTop: 4 }]} showsVerticalScrollIndicator={false}>
        <View style={[ui.card, ui.row, { gap: 13 }]}>
          <Avatar name={profile.name} size={58} color="#312e81" photo />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 18, fontWeight: '900', color: colors.ink }}>{profile.name}</Text>
            <Text style={ui.muted}>{account.email}</Text>
            <Text style={{ color: colors.green, fontWeight: '800', fontSize: 12.5 }}>● Online · MewHub Mail</Text>
          </View>
          <Pressable onPress={() => setEditing(!editing)} hitSlop={8} accessibilityLabel="Edit profile">
            <Ionicons name={editing ? 'close-outline' : 'create-outline'} size={23} color={colors.purple} />
          </Pressable>
        </View>
        {editing ? (
          <View style={[ui.card, { marginTop: 12, gap: 11 }]}>
            <Text style={ui.h2}>Edit profile</Text>
            <TextInput value={profile.name} onChangeText={(name) => setProfile({ ...profile, name })}
              placeholder="Display name" placeholderTextColor={colors.muted} style={ui.input} />
            <TextInput value={profile.signature} onChangeText={(signature) => setProfile({ ...profile, signature })}
              placeholder="Signature" placeholderTextColor={colors.muted} style={ui.input} />
            <Pressable onPress={() => { save('profile', profile); setEditing(false); toast('Profile saved'); }} style={ui.primaryBtn}>
              <Text style={ui.primaryText}>Save profile</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={[ui.card, { marginTop: 14, paddingVertical: 4 }]}>
          <ToggleRow icon="notifications-outline" title="Notifications" sub="New mail alerts on this device" value={settings.notifications} onChange={set('notifications')} />
          <ToggleRow icon="funnel-outline" title="Smart Filters" sub="Auto-sort Official, Clients, Marketing, Spam" value={settings.smartFilters} onChange={set('smartFilters')} />
          <ToggleRow icon="sparkles-outline" title="AI summaries" sub="AI Agent one-line mail summaries" value={settings.aiSummary} onChange={set('aiSummary')} />
          <ToggleRow icon="eye-outline" title="Read receipts" sub="Know when your mail is opened" value={settings.readReceipts} onChange={set('readReceipts')} />
          <ToggleRow icon="create-outline" title="Signature" sub={profile.signature} value={settings.signature} onChange={set('signature')} />
        </View>

        <View style={[ui.card, { marginTop: 14, paddingVertical: 4 }]}>
          <ToggleRow icon="shield-checkmark-outline" title="Two-factor authentication" sub="Extra security for your Post Office" value={settings.twoFactor} onChange={set('twoFactor')} />
          {([
            ['cloud-outline', 'Storage & Usage', '12.4 GB of 50 GB', 'storage'],
            ['people-outline', 'Contacts', 'People you mail often', 'contacts'],
            ['pricetag-outline', 'Labels', 'Organise with colour labels', 'labels'],
            ['headset-outline', 'Help & Support', 'Guides and contact support', 'help'],
          ] as [string, string, string, MoreSection][]).map(([icon, title, sub, section]) => (
            <Pressable key={section} onPress={() => props.openMore(section)} style={[ui.row, { gap: 12, paddingVertical: 13 }]}>
              <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={icon as never} size={20} color={colors.purple} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', color: colors.ink, fontSize: 15 }}>{title}</Text>
                <Text style={ui.muted}>{sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.ink} />
            </Pressable>
          ))}
        </View>

        <Pressable onPress={props.signOut} style={[ui.ghostBtn, { marginTop: 16 }]}>
          <Text style={[ui.ghostText, { color: colors.red }]}>Sign out</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
