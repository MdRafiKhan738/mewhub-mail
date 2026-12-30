import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, ScreenHeader, ToggleRow } from '../components/ui';
import { MewCat } from '../components/MewCat';
import { templates } from '../data';
import { colors, ui } from '../theme';
import { load, save, uid } from '../utils';
import type { ComposeDraft, ContactItem, Mail, MoreSection, Screen } from '../types';

const sections: { id: MoreSection; label: string; icon: string; color: string }[] = [
  { id: 'schedule', label: 'Schedule Send', icon: 'calendar-outline', color: '#ec4899' },
  { id: 'templates', label: 'Templates', icon: 'document-text-outline', color: '#7c3aed' },
  { id: 'labels', label: 'Labels', icon: 'pricetag-outline', color: '#f59e0b' },
  { id: 'contacts', label: 'Contacts', icon: 'people-outline', color: '#22c55e' },
  { id: 'custom', label: 'Custom Folders', icon: 'folder-outline', color: '#8b5cf6' },
  { id: 'storage', label: 'Storage & Usage', icon: 'cloud-outline', color: '#06b6d4' },
  { id: 'security', label: 'Account & Security', icon: 'shield-checkmark-outline', color: '#2563eb' },
  { id: 'help', label: 'Help & Support', icon: 'headset-outline', color: '#db2777' },
];

export function MoreScreen(props: {
  section: MoreSection;
  setSection: (s: MoreSection) => void;
  back: () => void;
  go: (s: Screen) => void;
  mails: Mail[];
  contacts: ContactItem[];
  setContacts: (c: ContactItem[]) => void;
  composeWith: (d: ComposeDraft) => void;
  toast: (t: string) => void;
  openSearch: (q: string, label: string) => void;
}) {
  const { section, setSection, toast } = props;
  const [labelName, setLabelName] = useState('');
  const [labels, setLabels] = useState<string[]>(() => load('labels', ['Client', 'Deal', 'Security', 'Travel', 'HR', 'Orders']));
  const [folderName, setFolderName] = useState('');
  const [customFolders, setCustomFolders] = useState<string[]>(() => load('customFolders', ['VIP Clients', 'Receipts']));
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [query, setQuery] = useState('');
  const [usedGb, setUsedGb] = useState<number>(() => load('usedGb', 12.4));
  const [security, setSecurity] = useState(() => load('security', { twoFactor: true, alerts: true, recovery: false }));
  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [openFaq, setOpenFaq] = useState(0);
  const scheduled = props.mails.filter((m) => m.folder === 'scheduled');

  const addLabel = () => {
    if (!labelName.trim()) return;
    const next = [...labels, labelName.trim()]; setLabels(next); save('labels', next); setLabelName(''); toast('Label created');
  };
  const addFolder = () => {
    if (!folderName.trim()) return;
    const next = [...customFolders, folderName.trim()]; setCustomFolders(next); save('customFolders', next); setFolderName(''); toast('Custom folder created');
  };
  const addContact = () => {
    if (!contactName.trim() || !contactEmail.includes('@')) { toast('Add name and valid email'); return; }
    props.setContacts([{ id: uid(), name: contactName.trim(), email: contactEmail.trim(), role: 'Contact', color: colors.purple }, ...props.contacts]);
    setContactName(''); setContactEmail(''); toast('Contact added');
  };

  return (
    <View style={ui.screen}>
      <ScreenHeader title="More" onBack={props.back} />
      <ScrollView contentContainerStyle={[ui.scroll, { paddingTop: 4 }]} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 11 }}>
          {sections.map((s) => (
            <Pressable key={s.id} onPress={() => setSection(s.id)}
              style={[ui.card, { width: '31%', flexGrow: 1, alignItems: 'center', gap: 8, paddingVertical: 16, borderColor: section === s.id ? colors.purple : colors.line, borderWidth: section === s.id ? 2 : 1 }]}>
              <Ionicons name={s.icon as never} size={30} color={s.color} />
              <Text style={{ fontWeight: '800', fontSize: 12.5, color: colors.ink, textAlign: 'center' }}>{s.label}</Text>
            </Pressable>
          ))}
          <Pressable onPress={() => props.go('ai')} style={[ui.card, { width: '31%', flexGrow: 1, alignItems: 'center', gap: 8, paddingVertical: 12 }]}>
            <MewCat size={38} />
            <Text style={{ fontWeight: '800', fontSize: 12.5, color: colors.ink }}>AI Agent</Text>
          </Pressable>
        </View>

        <View style={[ui.card, { marginTop: 16, gap: 12 }]}>
          {section === 'schedule' && (
            <>
              <Text style={ui.h2}>Schedule Send</Text>
              {scheduled.length === 0
                ? <Text style={ui.muted}>No scheduled mail yet. Compose a mail and tap the clock to schedule it.</Text>
                : scheduled.map((m) => (
                  <View key={m.id} style={[ui.row, { gap: 10 }]}>
                    <Ionicons name="time" size={22} color={colors.pink} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: '800', color: colors.ink }}>{m.subject}</Text>
                      <Text style={ui.muted}>To {m.email} · {m.time}</Text>
                    </View>
                  </View>
                ))}
              <Pressable onPress={() => props.composeWith({ to: '', subject: '', body: '' })} style={ui.primaryBtn}><Text style={ui.primaryText}>Compose scheduled mail</Text></Pressable>
            </>
          )}

          {section === 'templates' && (
            <>
              <Text style={ui.h2}>Templates</Text>
              {templates.map((t) => (
                <Pressable key={t.id} onPress={() => props.composeWith({ to: '', subject: t.subject, body: t.body })}
                  style={[ui.row, { gap: 12, backgroundColor: colors.soft, borderRadius: 16, padding: 14 }]}>
                  <Ionicons name="document-text" size={24} color={colors.purple} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '900', color: colors.ink }}>{t.name}</Text>
                    <Text style={ui.muted}>{t.subject}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={19} color={colors.ink} />
                </Pressable>
              ))}
            </>
          )}

          {section === 'labels' && (
            <>
              <Text style={ui.h2}>Labels</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
                {labels.map((l) => (
                  <Pressable key={l} onPress={() => props.openSearch(l, l)}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.soft, borderRadius: 13, paddingHorizontal: 12, paddingVertical: 9 }}>
                    <Ionicons name="pricetag" size={15} color={colors.purple} />
                    <Text style={{ fontWeight: '800', color: colors.deep }}>{l}</Text>
                  </Pressable>
                ))}
              </View>
              <View style={[ui.row, { gap: 10 }]}>
                <TextInput value={labelName} onChangeText={setLabelName} placeholder="New label…" placeholderTextColor={colors.muted} style={[ui.input, { flex: 1 }]} />
                <Pressable onPress={addLabel} style={[ui.primaryBtn, { paddingHorizontal: 17 }]}><Ionicons name="add" size={21} color="#fff" /></Pressable>
              </View>
            </>
          )}

          {section === 'contacts' && (
            <>
              <Text style={ui.h2}>Contacts</Text>
              <TextInput value={query} onChangeText={setQuery} placeholder="Search contacts…" placeholderTextColor={colors.muted} style={ui.input} />
              {props.contacts.filter((c) => `${c.name} ${c.email}`.toLowerCase().includes(query.toLowerCase())).map((c) => (
                <Pressable key={c.id} onPress={() => props.composeWith({ to: c.email, subject: '', body: `Hi ${c.name},\n\n` })}
                  style={[ui.row, { gap: 12 }]}>
                  <Avatar name={c.name} size={46} color={c.color} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '900', color: colors.ink }}>{c.name}</Text>
                    <Text style={ui.muted}>{c.email} · {c.role}</Text>
                  </View>
                  <Ionicons name="mail-outline" size={21} color={colors.purple} />
                </Pressable>
              ))}
              <TextInput value={contactName} onChangeText={setContactName} placeholder="Contact name" placeholderTextColor={colors.muted} style={ui.input} />
              <TextInput value={contactEmail} onChangeText={setContactEmail} placeholder="Contact email" autoCapitalize="none" placeholderTextColor={colors.muted} style={ui.input} />
              <Pressable onPress={addContact} style={ui.primaryBtn}><Text style={ui.primaryText}>Add contact</Text></Pressable>
            </>
          )}

          {section === 'custom' && (
            <>
              <Text style={ui.h2}>Custom Folders</Text>
              {customFolders.map((f) => (
                <Pressable key={f} onPress={() => props.openSearch(f === 'VIP Clients' ? 'Client' : f === 'Receipts' ? 'Invoice' : f, f)} style={[ui.row, { gap: 12 }]}>
                  <Ionicons name="folder" size={30} color={colors.violet} />
                  <Text style={{ flex: 1, fontWeight: '800', color: colors.ink }}>{f}</Text>
                  <Ionicons name="chevron-forward" size={19} color={colors.ink} />
                </Pressable>
              ))}
              <View style={[ui.row, { gap: 10 }]}>
                <TextInput value={folderName} onChangeText={setFolderName} placeholder="New folder…" placeholderTextColor={colors.muted} style={[ui.input, { flex: 1 }]} />
                <Pressable onPress={addFolder} style={[ui.primaryBtn, { paddingHorizontal: 17 }]}><Ionicons name="add" size={21} color="#fff" /></Pressable>
              </View>
            </>
          )}

          {section === 'storage' && (
            <>
              <Text style={ui.h2}>Storage & Usage</Text>
              <Text style={{ fontSize: 30, fontWeight: '900', color: colors.deep }}>{usedGb.toFixed(1)} GB <Text style={{ fontSize: 15, color: colors.muted }}>of 50 GB</Text></Text>
              <View style={{ height: 12, borderRadius: 7, backgroundColor: '#ede9fe', overflow: 'hidden' }}>
                <View style={{ width: `${Math.round((usedGb / 50) * 100)}%`, height: '100%', backgroundColor: colors.purple, borderRadius: 7 }} />
              </View>
              <Text style={ui.muted}>{Math.round((usedGb / 50) * 100)}% used · Mail, attachments, calendar and files.</Text>
              <Pressable disabled={usedGb <= 8.2} onPress={() => { const next = Math.max(8.2, +(usedGb - 1.6).toFixed(1)); setUsedGb(next); save('usedGb', next); toast('Large attachments cleaned'); }}
                style={[ui.ghostBtn, { opacity: usedGb <= 8.2 ? 0.5 : 1 }]}>
                <Text style={ui.ghostText}>{usedGb <= 8.2 ? 'Storage already clean' : 'Clean large attachments'}</Text>
              </Pressable>
            </>
          )}

          {section === 'security' && (
            <>
              <Text style={ui.h2}>Account & Security</Text>
              <ToggleRow icon="shield-checkmark-outline" title="Two-factor authentication" sub="Authenticator app or security key" value={security.twoFactor}
                onChange={(v) => { const n = { ...security, twoFactor: v }; setSecurity(n); save('security', n); toast('Security setting saved'); }} />
              <ToggleRow icon="notifications-outline" title="Sign-in alerts" sub="Alert on new device sign-in" value={security.alerts}
                onChange={(v) => { const n = { ...security, alerts: v }; setSecurity(n); save('security', n); toast('Security setting saved'); }} />
              <ToggleRow icon="key-outline" title="Recovery email" sub="Add a backup recovery address" value={security.recovery}
                onChange={(v) => { const n = { ...security, recovery: v }; setSecurity(n); save('security', n); toast('Security setting saved'); }} />
              <Pressable onPress={() => setPwOpen(!pwOpen)} style={ui.ghostBtn}>
                <Text style={ui.ghostText}>{pwOpen ? 'Cancel' : 'Change password'}</Text>
              </Pressable>
              {pwOpen ? (
                <>
                  <TextInput value={pw} onChangeText={setPw} secureTextEntry placeholder="New password (8+ characters)"
                    placeholderTextColor={colors.muted} style={ui.input} />
                  <TextInput value={pw2} onChangeText={setPw2} secureTextEntry placeholder="Repeat new password"
                    placeholderTextColor={colors.muted} style={ui.input} />
                  <Pressable onPress={() => {
                    if (pw.length < 8) return toast('Password needs 8+ characters');
                    if (pw !== pw2) return toast('Passwords do not match');
                    setPw(''); setPw2(''); setPwOpen(false); toast('Password changed');
                  }} style={ui.primaryBtn}><Text style={ui.primaryText}>Update password</Text></Pressable>
                </>
              ) : null}
            </>
          )}

          {section === 'help' && (
            <>
              <Text style={ui.h2}>Help & Support</Text>
              {[
                ['How do Smart Filters work?', 'MewHub automatically sorts mail into Official, Clients, Marketing, Personal and Spam. You can move any mail and the filter learns.'],
                ['How do I schedule a mail?', 'Compose your mail, tap the clock icon, then pick a send time.'],
                ['What can AI Agent do?', 'Summarize inbox, draft replies, clean marketing and spam, and find important mail.'],
              ].map(([q, a], i) => (
                <View key={q}>
                  <Pressable onPress={() => setOpenFaq(openFaq === i ? -1 : i)} style={[ui.row, { gap: 8, paddingVertical: 6 }]}>
                    <Text style={{ flex: 1, fontWeight: '900', color: colors.ink }}>{q}</Text>
                    <Ionicons name={openFaq === i ? 'chevron-up' : 'chevron-down'} size={19} color={colors.purple} />
                  </Pressable>
                  {openFaq === i ? <Text style={ui.muted}>{a}</Text> : null}
                </View>
              ))}
              <Pressable onPress={() => props.composeWith({ to: 'support@mewhub.com', subject: 'MewHub Mail support', body: 'Hi MewHub Support,\n\n' })} style={ui.primaryBtn}>
                <Text style={ui.primaryText}>Contact support</Text>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
