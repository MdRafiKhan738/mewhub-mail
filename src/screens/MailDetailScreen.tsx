import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, ScreenHeader } from '../components/ui';
import { MewCat } from '../components/MewCat';
import { colors, ui } from '../theme';
import { downloadText, summarize } from '../utils';
import type { ComposeDraft, FolderId, Mail } from '../types';

export function MailDetailScreen(props: {
  mail: Mail;
  back: () => void;
  toggleStar: (id: string) => void;
  move: (id: string, folder: FolderId, label: string) => void;
  snooze: (id: string) => void;
  composeWith: (draft: ComposeDraft) => void;
  toast: (t: string) => void;
}) {
  const { mail, back, move, composeWith, toast } = props;
  const [summary, setSummary] = useState('');
  const [preview, setPreview] = useState(false);
  const action = (icon: string, label: string, fn: () => void, color = colors.purple) => (
    <Pressable key={label} onPress={fn} style={s.action}>
      <Ionicons name={icon as never} size={22} color={color} />
      <Text style={{ fontSize: 11.5, fontWeight: '800', color: colors.ink }}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={ui.screen}>
      <ScreenHeader title="Mail" onBack={back} right={
        <Pressable onPress={() => props.toggleStar(mail.id)} hitSlop={10}>
          <Ionicons name={mail.starred ? 'star' : 'star-outline'} size={26} color={mail.starred ? '#f59e0b' : colors.ink} />
        </Pressable>
      } />
      <ScrollView contentContainerStyle={[ui.scroll, { paddingTop: 4 }]} showsVerticalScrollIndicator={false}>
        <Text style={{ fontSize: 22, fontWeight: '900', color: colors.ink, lineHeight: 28 }}>{mail.subject}</Text>
        <View style={{ flexDirection: 'row', gap: 7, marginTop: 10, flexWrap: 'wrap' }}>
          {mail.labels.map((l) => (
            <View key={l} style={s.label}><Text style={{ color: colors.deep, fontWeight: '800', fontSize: 12 }}>{l}</Text></View>
          ))}
          {mail.important ? <View style={[s.label, { backgroundColor: '#ffedd5' }]}><Text style={{ color: '#c2410c', fontWeight: '800', fontSize: 12 }}>Important</Text></View> : null}
        </View>

        <View style={[ui.card, ui.row, { gap: 12, marginTop: 16 }]}>
          <Avatar name={mail.sender} size={50} color={mail.color === '#ffffff' ? '#4285f4' : mail.color} />
          <View style={{ flex: 1 }}>
            <View style={[ui.row, { gap: 5 }]}>
              <Text style={{ fontWeight: '900', fontSize: 16, color: colors.ink }}>{mail.sender}</Text>
              {mail.verified ? <Ionicons name="checkmark-circle" size={16} color={colors.purple} /> : null}
            </View>
            <Text style={ui.muted}>{mail.email}</Text>
            <Text style={ui.muted}>to me · {mail.time}</Text>
          </View>
        </View>

        <Pressable onPress={() => setSummary(summarize(mail.body))} style={[ui.card, ui.row, { gap: 12, marginTop: 14, backgroundColor: '#f5f0ff' }]}>
          <MewCat size={40} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '900', color: colors.deep }}>AI Agent summary</Text>
            <Text style={ui.muted}>{summary || 'Tap to summarize this mail in one line.'}</Text>
          </View>
          <Ionicons name="sparkles" size={20} color={colors.purple} />
        </Pressable>

        <View style={[ui.card, { marginTop: 14 }]}>
          <Text style={{ fontSize: 15.5, lineHeight: 24, color: colors.ink }}>{mail.body}</Text>
          {mail.attachment ? (
            <Pressable onPress={() => setPreview(!preview)} style={[ui.row, s.attach]}>
              <Ionicons name="document-attach-outline" size={24} color={colors.purple} />
              <Text style={{ flex: 1, fontWeight: '800', color: colors.ink }}>{mail.attachment}</Text>
              <Ionicons name={preview ? 'chevron-up' : 'eye-outline'} size={21} color={colors.purple} />
            </Pressable>
          ) : null}
          {mail.attachment && preview ? (
            <View style={{ marginTop: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 14, gap: 8 }}>
              <Text style={{ fontWeight: '900', color: colors.ink }}>{mail.attachment}</Text>
              <Text style={ui.muted}>From {mail.sender} · {mail.subject}</Text>
              <Pressable onPress={() => { downloadText(mail.attachment || 'attachment.txt', `${mail.subject}\n\n${mail.body}`); toast('Attachment downloaded'); }}
                style={[ui.ghostBtn, { flexDirection: 'row', gap: 8 }]}>
                <Ionicons name="download-outline" size={18} color={colors.deep} />
                <Text style={ui.ghostText}>Download</Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        <View style={[ui.row, { gap: 10, marginTop: 16 }]}>
          <Pressable
            onPress={() => composeWith({ to: mail.email, subject: `Re: ${mail.subject}`, body: `\n\n— Md Rasel\n\nOn ${mail.time}, ${mail.sender} wrote:\n${mail.preview}` })}
            style={[ui.primaryBtn, { flex: 1, flexDirection: 'row', gap: 8 }]}
          >
            <Ionicons name="arrow-undo" size={18} color="#fff" />
            <Text style={ui.primaryText}>Reply</Text>
          </Pressable>
          <Pressable
            onPress={() => composeWith({ to: '', subject: `Fwd: ${mail.subject}`, body: `Forwarded from ${mail.sender} <${mail.email}>:\n\n${mail.body}` })}
            style={[ui.ghostBtn, { flex: 1, flexDirection: 'row', gap: 8 }]}
          >
            <Ionicons name="arrow-redo" size={18} color={colors.deep} />
            <Text style={ui.ghostText}>Forward</Text>
          </Pressable>
        </View>

        <View style={[ui.card, ui.row, { justifyContent: 'space-around', marginTop: 14, paddingVertical: 12 }]}>
          {action('archive-outline', 'Archive', () => move(mail.id, 'archive', 'Archived'))}
          {action('time-outline', 'Snooze', () => props.snooze(mail.id))}
          {action('shield-outline', 'Spam', () => move(mail.id, 'spam', 'Moved to Spam'), '#f97316')}
          {action('trash-outline', 'Trash', () => move(mail.id, 'trash', 'Moved to Trash'), colors.red)}
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  label: { backgroundColor: colors.soft, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 4 },
  attach: { gap: 10, marginTop: 18, backgroundColor: colors.soft, borderRadius: 14, padding: 13 },
  action: { alignItems: 'center', gap: 4, width: 64 },
});
