import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Avatar, Logo } from '../components/ui';
import { MewCat } from '../components/MewCat';
import { account, folderMeta } from '../data';
import { colors, ui } from '../theme';
import type { FolderId, MoreSection, Screen } from '../types';

export function FoldersScreen(props: {
  counts: Record<string, number>;
  pickFolder: (f: FolderId | 'inbox', label: string) => void;
  go: (s: Screen) => void;
  goHome: () => void;
  openMore: (s: MoreSection) => void;
  toast: (t: string) => void;
  back: () => void;
}) {
  const { counts, pickFolder, go, openMore, toast } = props;
  const tile = (icon: React.ReactNode, label: string, onPress: () => void, badge?: number) => (
    <Pressable key={label} onPress={onPress} style={s.tile}>
      {badge ? <View style={s.badge}><Text style={s.badgeText}>{badge}</Text></View> : null}
      {icon}
      <Text style={s.tileLabel}>{label}</Text>
    </Pressable>
  );
  const bigIcon = (name: string, color: string) => <Ionicons name={name as never} size={36} color={color} />;

  const rows: { icon: string; label: string; action: () => void }[] = [
    { icon: 'calendar-outline', label: 'Schedule Send', action: () => openMore('schedule') },
    { icon: 'document-text-outline', label: 'Templates', action: () => openMore('templates') },
    { icon: 'pricetag-outline', label: 'Labels', action: () => openMore('labels') },
    { icon: 'people-outline', label: 'Contacts', action: () => openMore('contacts') },
    { icon: 'shield-checkmark-outline', label: 'Account & Security', action: () => openMore('security') },
    { icon: 'headset-outline', label: 'Help & Support', action: () => openMore('help') },
  ];

  return (
    <ScrollView style={ui.screen} contentContainerStyle={{ paddingBottom: 118 }} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={['#4c1d95', '#7c3aed']} style={s.header}>
        <Pressable onPress={props.back} hitSlop={10} accessibilityLabel="Back"
          style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </Pressable>
        <Logo size={42} />
        <Text style={{ color: '#fff', fontSize: 26, fontWeight: '900', flex: 1 }}>Post Office</Text>
        <Pressable onPress={props.goHome} hitSlop={10} accessibilityLabel="Close folders">
          <Ionicons name="close" size={28} color="#fff" />
        </Pressable>
      </LinearGradient>

      <View style={{ paddingHorizontal: 16, marginTop: -8 }}>
        <Pressable onPress={() => go('settings')} style={[ui.card, ui.row, { gap: 12 }]}>
          <View>
            <Avatar name={account.name} size={56} color="#312e81" photo />
            <View style={s.online} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 19, fontWeight: '900', color: colors.ink }}>{account.name}</Text>
            <Text style={ui.muted}>{account.email}</Text>
          </View>
          <Ionicons name="chevron-down" size={22} color={colors.ink} />
        </Pressable>

        <View style={s.grid}>
          {tile(bigIcon('settings', colors.purple), 'Settings', () => go('settings'))}
          {tile(<MewCat size={42} />, 'AI Agent', () => go('ai'))}
          {tile(bigIcon('funnel', colors.purple), 'Smart Filters', () => { pickFolder('inbox', 'Inbox'); toast('Smart Filters on — Recent first'); })}
        </View>

        <View style={s.grid}>
          {folderMeta.slice(0, 8).map((f) =>
            tile(bigIcon(f.icon, f.color), f.label, () => pickFolder(f.id, f.label),
              ['archive', 'trash'].includes(f.id) ? undefined : counts[f.id] || undefined),
          )}
          {tile(bigIcon('folder', '#7c3aed'), 'Custom Folders', () => openMore('custom'))}
        </View>

        <View style={[ui.card, { marginTop: 14, paddingVertical: 4 }]}>
          {rows.slice(0, 4).map((r) => (
            <Pressable key={r.label} onPress={r.action} style={[ui.row, s.rowItem]}>
              <Ionicons name={r.icon as never} size={24} color={colors.purple} />
              <Text style={s.rowLabel}>{r.label}</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.ink} />
            </Pressable>
          ))}
          <Pressable onPress={() => openMore('storage')} style={{ paddingVertical: 12 }}>
            <View style={[ui.row, { gap: 13 }]}>
              <Ionicons name="cloud-outline" size={25} color={colors.purple} />
              <Text style={s.rowLabel}>Storage & Usage</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.ink} />
            </View>
            <View style={[ui.row, { marginLeft: 37, marginTop: 5 }]}>
              <Text style={[ui.muted, { flex: 1 }]}>12.4 GB of 50 GB</Text>
              <Text style={ui.muted}>25%</Text>
            </View>
            <View style={s.bar}><View style={s.barFill} /></View>
          </Pressable>
          {rows.slice(4).map((r) => (
            <Pressable key={r.label} onPress={r.action} style={[ui.row, s.rowItem]}>
              <Ionicons name={r.icon as never} size={24} color={colors.purple} />
              <Text style={s.rowLabel}>{r.label}</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.ink} />
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 18, paddingTop: 22, paddingBottom: 34,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
  },
  online: { position: 'absolute', right: -2, bottom: -2, width: 15, height: 15, borderRadius: 8, backgroundColor: colors.green, borderWidth: 2.5, borderColor: '#fff' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 14 },
  tile: {
    width: '31%', flexGrow: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.line,
    borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, gap: 8, minHeight: 102,
  },
  tileLabel: { fontWeight: '800', fontSize: 13.5, color: colors.ink, textAlign: 'center' },
  badge: { position: 'absolute', top: 8, right: 8, backgroundColor: colors.purple, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2, zIndex: 2 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '900' },
  rowItem: { gap: 13, paddingVertical: 13 },
  rowLabel: { flex: 1, fontSize: 16, fontWeight: '800', color: colors.ink },
  bar: { height: 9, borderRadius: 5, backgroundColor: '#ede9fe', marginLeft: 37, marginTop: 8, overflow: 'hidden' },
  barFill: { width: '25%', height: '100%', borderRadius: 5, backgroundColor: colors.purple },
});
