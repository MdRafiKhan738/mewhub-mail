import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenHeader } from '../components/ui';
import { MewCat } from '../components/MewCat';
import { colors, ui } from '../theme';
import type { ComposeDraft, Mail } from '../types';

interface Msg { id: string; from: 'me' | 'ai'; text: string; }

export function AiAgentScreen(props: {
  back: () => void;
  mails: Mail[];
  composeWith: (d: ComposeDraft) => void;
  toast: (t: string) => void;
}) {
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 'a0', from: 'ai', text: 'Hi Rasel, I am your MewHub AI Agent. I can summarize your inbox, find important mail, and draft replies.' },
  ]);
  const [input, setInput] = useState('');
  const unread = props.mails.filter((m) => m.unread).length;
  const important = props.mails.filter((m) => m.important);

  const ask = (question: string) => {
    const q = question.trim();
    if (!q) return;
    let answer = 'Done. I checked your Post Office and everything looks organised. Try “summarize inbox” or “draft reply”.';
    if (/summar|inbox|unread/i.test(q)) {
      answer = `You have ${unread} unread mails. Most important: ${important.map((m) => m.sender).join(', ') || 'none'}. The Mixubites partnership mail needs a reply first.`;
    } else if (/draft|reply|write/i.test(q)) {
      answer = 'I drafted a reply to Mixubites — tap “Use draft” below to open it in Compose.';
    } else if (/spam|marketing/i.test(q)) {
      answer = 'Smart Filters already separated Marketing and Spam. Your inbox stays clean.';
    } else if (/find|search|where/i.test(q)) {
      const hit = props.mails.find((m) => q.toLowerCase().split(/\s+/).some((w) => w.length > 3 && `${m.sender} ${m.subject}`.toLowerCase().includes(w)));
      answer = hit ? `Found it: “${hit.subject}” from ${hit.sender} (${hit.time}). It is in your ${hit.folder} folder.` : 'I could not find that mail. Try the sender name, like “find Mixubites”.';
    } else if (/meet|calendar|schedule|task/i.test(q)) {
      answer = 'Your next meeting is the Mixubites partnership call, Thursday 3 PM on MewHub Meet. Open Meet from Home to join, or Calendar to reschedule.';
    }
    setMsgs((prev) => [...prev, { id: `m${Date.now()}`, from: 'me', text: q }, { id: `a${Date.now()}`, from: 'ai', text: answer }]);
    setInput('');
  };

  return (
    <View style={ui.screen}>
      <ScreenHeader title="AI Agent" onBack={props.back} />
      <ScrollView contentContainerStyle={[ui.scroll, { paddingTop: 4 }]} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={['#4c1d95', '#9333ea', '#ec4899']} style={s.hero}>
          <MewCat size={76} />
          <Text style={{ color: '#fff', fontSize: 21, fontWeight: '900', marginTop: 8 }}>MewHub AI Agent</Text>
          <Text style={{ color: '#ede9fe', fontSize: 13.5 }}>{unread} unread · {important.length} important · Smart Filters on</Text>
        </LinearGradient>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 16 }}>
          {['Summarize inbox', 'Draft reply', 'Clean spam & marketing'].map((chip) => (
            <Pressable key={chip} onPress={() => ask(chip)} style={s.chip}>
              <Ionicons name="sparkles" size={15} color={colors.purple} />
              <Text style={{ fontWeight: '800', color: colors.deep, fontSize: 13 }}>{chip}</Text>
            </Pressable>
          ))}
        </View>

        <View style={{ gap: 10, marginTop: 16 }}>
          {msgs.map((msg) => (
            <View key={msg.id} style={[s.bubble, msg.from === 'me' ? s.mine : s.theirs]}>
              <Text style={{ color: msg.from === 'me' ? '#fff' : colors.ink, lineHeight: 20, fontSize: 14.5 }}>{msg.text}</Text>
            </View>
          ))}
        </View>

        <Pressable
          onPress={() => props.composeWith({
            to: 'hello@mixubites.example', subject: 'Re: New partnership proposal',
            body: 'Hi Mixubites Team,\n\nThank you for the proposal. Thursday afternoon works for me. Let’s discuss mail, calendar and AI Agent rollout for your team.\n\nBest,\nMd Rasel',
          })}
          style={[ui.primaryBtn, { marginTop: 16, flexDirection: 'row', gap: 8 }]}
        >
          <Ionicons name="create-outline" size={18} color="#fff" />
          <Text style={ui.primaryText}>Use AI draft reply</Text>
        </Pressable>

        <View style={[ui.row, { gap: 10, marginTop: 14 }]}>
          <TextInput value={input} onChangeText={setInput} placeholder="Ask AI Agent…" placeholderTextColor={colors.muted}
            style={[ui.input, { flex: 1 }]} onSubmitEditing={() => ask(input)} />
          <Pressable onPress={() => ask(input)} style={s.sendBtn}>
            <Ionicons name="send" size={20} color="#fff" />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  hero: { borderRadius: 26, alignItems: 'center', paddingVertical: 26, paddingHorizontal: 18 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.line, borderRadius: 15, paddingHorizontal: 13, paddingVertical: 10 },
  bubble: { maxWidth: '88%', borderRadius: 20, padding: 14 },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.purple, borderBottomRightRadius: 6 },
  theirs: { alignSelf: 'flex-start', backgroundColor: '#fff', borderWidth: 1, borderColor: colors.line, borderBottomLeftRadius: 6 },
  sendBtn: { width: 52, height: 52, borderRadius: 17, backgroundColor: colors.purple, alignItems: 'center', justifyContent: 'center' },
});
