import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader } from '../components/ui';
import { MewCat } from '../components/MewCat';
import { colors, ui } from '../theme';
import type { ComposeDraft } from '../types';

const scheduleOptions = ['Tomorrow 9 AM', 'Tomorrow 6 PM', 'Monday 10 AM'];

export function ComposeScreen(props: {
  draft: ComposeDraft;
  setDraft: (d: ComposeDraft) => void;
  back: () => void;
  send: (scheduledFor?: string) => void;
  saveDraft: () => void;
  toast: (t: string) => void;
}) {
  const { draft, setDraft, back, send, saveDraft, toast } = props;
  const [attachments, setAttachments] = useState<string[]>([]);
  const [showSchedule, setShowSchedule] = useState(false);
  const valid = draft.to.includes('@') && draft.subject.trim().length > 0;

  const aiWrite = () => {
    setDraft({
      ...draft,
      subject: draft.subject || 'Quick update',
      body: draft.body || 'Hi,\n\nHope you are well. Sharing a quick update and the next steps below. Please let me know your thoughts.\n\nBest regards,\nMd Rasel\nrasel@mewhub.com',
    });
    toast('AI Agent drafted your mail');
  };

  return (
    <View style={ui.screen}>
      <ScreenHeader title="Compose" onBack={back} right={
        <Pressable onPress={saveDraft} hitSlop={8}><Text style={{ color: colors.purple, fontWeight: '900' }}>Save draft</Text></Pressable>
      } />
      <ScrollView contentContainerStyle={[ui.scroll, { paddingTop: 4 }]} showsVerticalScrollIndicator={false}>
        <View style={[ui.card, { gap: 12 }]}>
          <View style={[ui.row, { gap: 10 }]}>
            <Text style={s.fieldLabel}>To</Text>
            <TextInput value={draft.to} onChangeText={(to) => setDraft({ ...draft, to })} placeholder="name@example.com"
              autoCapitalize="none" keyboardType="email-address" style={[ui.input, { flex: 1 }]} placeholderTextColor={colors.muted} />
          </View>
          <View style={[ui.row, { gap: 10 }]}>
            <Text style={s.fieldLabel}>Subject</Text>
            <TextInput value={draft.subject} onChangeText={(subject) => setDraft({ ...draft, subject })} placeholder="Subject"
              style={[ui.input, { flex: 1 }]} placeholderTextColor={colors.muted} />
          </View>
          <TextInput value={draft.body} onChangeText={(body) => setDraft({ ...draft, body })} placeholder="Write your mail…"
            multiline textAlignVertical="top" style={[ui.input, { minHeight: 220, lineHeight: 22 }]} placeholderTextColor={colors.muted} />
          {attachments.map((a) => (
            <View key={a} style={[ui.row, s.attach]}>
              <Ionicons name="attach" size={18} color={colors.purple} />
              <Text style={{ flex: 1, fontWeight: '700', color: colors.ink }}>{a}</Text>
              <Pressable onPress={() => setAttachments(attachments.filter((x) => x !== a))} hitSlop={8}>
                <Ionicons name="close" size={18} color={colors.muted} />
              </Pressable>
            </View>
          ))}
        </View>

        <View style={[ui.row, { gap: 10, marginTop: 14 }]}>
          <Pressable onPress={aiWrite} style={[ui.card, ui.row, { flex: 1, gap: 10, paddingVertical: 12 }]}>
            <MewCat size={34} />
            <Text style={{ fontWeight: '900', color: colors.deep }}>AI write</Text>
          </Pressable>
          <Pressable onPress={() => { setAttachments([...attachments, `attachment-${attachments.length + 1}.pdf`]); toast('Attachment added'); }}
            style={[ui.card, ui.row, { flex: 1, gap: 8, paddingVertical: 12, justifyContent: 'center' }]}>
            <Ionicons name="attach" size={21} color={colors.purple} />
            <Text style={{ fontWeight: '900', color: colors.deep }}>Attach</Text>
          </Pressable>
        </View>

        {showSchedule ? (
          <View style={[ui.card, { marginTop: 14, gap: 8 }]}>
            <Text style={ui.h2}>Schedule send</Text>
            {scheduleOptions.map((opt) => (
              <Pressable key={opt} disabled={!valid} onPress={() => send(opt)} style={[ui.ghostBtn, !valid && { opacity: 0.45 }]}>
                <Text style={ui.ghostText}>{opt}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={[ui.row, { gap: 10, marginTop: 16 }]}>
          <Pressable onPress={() => setShowSchedule(!showSchedule)} style={[ui.ghostBtn, { width: 58 }]}>
            <Ionicons name="time-outline" size={23} color={colors.deep} />
          </Pressable>
          <Pressable disabled={!valid} onPress={() => send()} style={[ui.primaryBtn, { flex: 1, flexDirection: 'row', gap: 8, opacity: valid ? 1 : 0.45 }]}>
            <Ionicons name="send" size={18} color="#fff" />
            <Text style={ui.primaryText}>Send mail</Text>
          </Pressable>
        </View>
        {!valid ? <Text style={[ui.muted, { textAlign: 'center', marginTop: 10 }]}>Add a valid email and subject to send.</Text> : null}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  fieldLabel: { width: 58, fontWeight: '900', color: colors.deep },
  attach: { gap: 8, backgroundColor: colors.soft, borderRadius: 12, padding: 11 },
});
