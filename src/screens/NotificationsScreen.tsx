import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader } from '../components/ui';
import { colors, ui } from '../theme';
import type { Mail } from '../types';

export function NotificationsScreen(props: {
  back: () => void;
  mails: Mail[];
  openMail: (m: Mail) => void;
  markAllRead: () => void;
}) {
  const unread = props.mails.filter((m) => m.unread);
  return (
    <View style={ui.screen}>
      <ScreenHeader title="Notifications" onBack={props.back} right={
        <Pressable onPress={props.markAllRead} hitSlop={8}>
          <Text style={{ color: colors.purple, fontWeight: '900' }}>Mark all read</Text>
        </Pressable>
      } />
      <ScrollView contentContainerStyle={[ui.scroll, { paddingTop: 4 }]} showsVerticalScrollIndicator={false}>
        {unread.length === 0 ? (
          <View style={[ui.card, { alignItems: 'center', paddingVertical: 36, gap: 8 }]}>
            <Ionicons name="notifications-off-outline" size={42} color={colors.purple} />
            <Text style={ui.h2}>All caught up</Text>
            <Text style={ui.muted}>No unread mail notifications.</Text>
          </View>
        ) : unread.map((mail) => (
          <Pressable key={mail.id} onPress={() => props.openMail(mail)} style={[ui.card, ui.row, { gap: 12, marginBottom: 11 }]}>
            <View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="mail-unread" size={23} color={colors.purple} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '900', color: colors.ink }}>{mail.sender}</Text>
              <Text numberOfLines={1} style={ui.muted}>{mail.subject}</Text>
            </View>
            <Text style={{ fontWeight: '700', color: colors.muted }}>{mail.time}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
