import React, { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Logo } from '../components/ui';
import { MewCat } from '../components/MewCat';
import { colors } from '../theme';
import type { ComposeDraft } from '../types';

const scheduleOptions = ['Tomorrow 9 AM', 'Tomorrow 6 PM', 'Monday 10 AM'];
const defaultRecipients = ['alice@company.com', 'team@mewhub.com'];
const recipientColors = ['#7c3aed', '#ec4899', '#2563eb', '#059669', '#f59e0b'];

type Panel = 'drafts' | 'templates' | 'ai' | 'from' | 'priority' | 'schedule' | 'more' | null;

export function ComposeScreen(props: {
  draft: ComposeDraft;
  setDraft: (d: ComposeDraft) => void;
  back: () => void;
  send: (scheduledFor?: string) => void;
  saveDraft: () => void;
  toast: (t: string) => void;
}) {
  const { draft, setDraft, back, send, saveDraft, toast } = props;
  const [recipients, setRecipients] = useState<string[]>(() =>
    draft.to.trim() ? draft.to.split(',').map((x) => x.trim()).filter(Boolean) : defaultRecipients,
  );
  const [subject, setSubject] = useState(draft.subject || 'Project Update');
  const [body, setBody] = useState(draft.body || '');
  const [from, setFrom] = useState('rasel@mewhub.com');
  const [priority, setPriority] = useState<'Low' | 'Normal' | 'High'>('Normal');
  const [showCc, setShowCc] = useState(false);
  const [cc, setCc] = useState('');
  const [bcc, setBcc] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [panel, setPanel] = useState<Panel>(null);
  const [encrypted, setEncrypted] = useState(false);
  const [format, setFormat] = useState({ bold: false, italic: false, underline: false, strike: false });
  const [align, setAlign] = useState<'left' | 'center' | 'right'>('left');
  const [history, setHistory] = useState<string[]>([]);
  const [fontSize, setFontSize] = useState(15);
  const [expanded, setExpanded] = useState(false);
  const [newRecipient, setNewRecipient] = useState('');
  const [addingRecipient, setAddingRecipient] = useState(false);
  const [future, setFuture] = useState<string[]>([]);

  const valid = recipients.some((x) => x.includes('@')) && subject.trim().length > 0;
  const decoration = useMemo(() => {
    if (format.underline && format.strike) return 'underline line-through' as const;
    if (format.underline) return 'underline' as const;
    if (format.strike) return 'line-through' as const;
    return 'none' as const;
  }, [format]);

  const sync = (nextRecipients = recipients, nextSubject = subject, nextBody = body) => {
    setDraft({ to: nextRecipients.join(', '), subject: nextSubject, body: nextBody, attachment: attachments[0], priority });
  };

  useEffect(() => {
    sync(recipients, subject, body);
    // The screen is remounted for every compose session; seed the parent draft once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeBody = (next: string, record = true) => {
    if (record && next !== body) {
      setHistory((h) => [...h.slice(-19), body]);
      setFuture([]);
    }
    setBody(next);
    sync(recipients, subject, next);
  };
  const changeSubject = (next: string) => {
    setSubject(next);
    sync(recipients, next, body);
  };
  const changeRecipients = (next: string[]) => {
    setRecipients(next);
    sync(next, subject, body);
  };
  const addRecipient = (email: string) => {
    if (recipients.includes(email)) {
      toast(`${email} is already added`);
      return;
    }
    changeRecipients([...recipients, email]);
    toast(`${email} added`);
  };
  const addAttachment = (name: string) => {
    const next = attachments.includes(name) ? `${name.replace(/(\.[^.]+)$/, '')}-${attachments.length + 1}$1` : name;
    setAttachments([...attachments, next]);
    setDraft({ to: recipients.join(', '), subject, body, attachment: next, priority });
    toast(`${next} attached`);
  };

  const aiWrite = () => {
    const next = body.trim()
      ? body
      : 'Hi Alice and team,\n\nSharing a quick project update: the latest work is on track, and the next steps are ready for your review. Please let me know your thoughts.\n\nBest regards,\nMd Rasel\nrasel@mewhub.com';
    changeBody(next);
    setPanel(null);
    toast('AI Assistant wrote your mail');
  };
  const aiImprove = () => {
    if (!body.trim()) {
      aiWrite();
      return;
    }
    changeBody(body.replace(/\s+\n/g, '\n').trim().replace(/^hi\b/i, 'Hello'));
    toast('AI Assistant improved your mail');
  };
  const aiTone = () => {
    if (!body.trim()) {
      aiWrite();
      return;
    }
    changeBody(body.includes('Thank you') ? body : `${body.trim()}\n\nThank you for your time and support.`);
    toast('Tone made warm and professional');
  };
  const aiTranslate = () => {
    if (!body.trim()) {
      changeBody('Hello,\n\nI hope you are well. Please find the project update below and share your feedback.\n\nBest regards,\nMd Rasel');
    } else {
      toast('Mail translated to English');
    }
    setPanel(null);
  };

  const insertList = (ordered: boolean) => {
    const prefix = ordered ? '1. ' : '• ';
    changeBody(body ? `${body.replace(/\n?$/, '\n')}${prefix}` : prefix);
  };
  const undo = () => {
    const previous = history[history.length - 1];
    if (previous === undefined) return toast('Nothing to undo');
    setHistory(history.slice(0, -1));
    setFuture([body, ...future]);
    setBody(previous);
    sync(recipients, subject, previous);
  };
  const redo = () => {
    const next = future[0];
    if (next === undefined) return toast('Nothing to redo');
    setFuture(future.slice(1));
    setHistory([...history, body]);
    setBody(next);
    sync(recipients, subject, next);
  };
  const cycleAlign = () => {
    const next = align === 'left' ? 'center' : align === 'center' ? 'right' : 'left';
    setAlign(next);
    toast(`Aligned ${next}`);
  };
  const discard = () => {
    setDraft({ to: '', subject: '', body: '' });
    toast('Mail discarded');
    back();
  };
  const doSend = (scheduledFor?: string) => {
    if (!valid) return toast('Add a recipient and subject first');
    sync();
    setPanel(null);
    send(scheduledFor);
  };

  const topAction = (label: string, icon: React.ReactNode, onPress: () => void, active = false) => (
    <Pressable key={label} onPress={onPress} accessibilityLabel={label} style={[s.topAction, active && s.topActionActive]}>
      {icon}
      <Text style={s.topActionText}>{label}</Text>
    </Pressable>
  );

  const toolButton = (label: string, icon: React.ReactNode, onPress: () => void, active = false) => (
    <Pressable key={label} onPress={onPress} accessibilityLabel={label} hitSlop={4} style={[s.toolBtn, active && s.toolBtnActive]}>
      {icon}
    </Pressable>
  );

  const aiButton = (label: string, icon: string, onPress: () => void) => (
    <Pressable key={label} onPress={onPress} accessibilityLabel={`AI ${label}`} style={[s.aiBtn, { flexGrow: label === 'Write' ? 5 : label === 'Improve' ? 6.4 : label === 'Tone' ? 4.6 : 7.2 }]}>
      <Ionicons name={icon as never} size={10} color={colors.purple} />
      <Text numberOfLines={1} style={s.aiBtnText}>{label}</Text>
    </Pressable>
  );

  const actionTile = (label: string, icon: React.ReactNode, onPress: () => void, active = false) => (
    <Pressable key={label} onPress={onPress} accessibilityLabel={label} style={[s.actionTile, active && s.actionTileActive]}>
      {icon}
      <Text numberOfLines={1} style={s.actionTileText}>{label}</Text>
    </Pressable>
  );

  const panelOption = (label: string, sub: string, onPress: () => void) => (
    <Pressable key={label} onPress={onPress} style={s.panelOption}>
      <View style={{ flex: 1 }}>
        <Text style={s.panelOptionTitle}>{label}</Text>
        <Text style={s.panelOptionSub}>{sub}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.muted} />
    </Pressable>
  );

  return (
    <View style={s.root}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={['#4c1d95', '#6d28d9', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.header}>
          <View style={[s.wave, s.waveOne]} />
          <View style={[s.wave, s.waveTwo]} />
          <View style={s.headerTop}>
            <Pressable onPress={back} accessibilityLabel="Back" hitSlop={10} style={s.backBtn}>
              <Ionicons name="chevron-back" size={23} color="#fff" />
            </Pressable>
            <Logo size={31} />
            <Text style={s.postOffice}>Post Office</Text>
            <View style={{ flex: 1 }} />
            {topAction('Drafts', <Ionicons name="document-outline" size={18} color="#fff" />, () => setPanel('drafts'))}
            {topAction('Templates', <Ionicons name="layers-outline" size={18} color="#fff" />, () => setPanel('templates'))}
            {topAction('AI Assistant', <MewCat size={22} />, () => setPanel('ai'), true)}
          </View>

          <View style={s.composeTitleRow}>
            <LinearGradient colors={['#a855f7', '#7c3aed']} style={s.pencilTile}>
              <Ionicons name="create-outline" size={24} color="#fff" />
            </LinearGradient>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={s.composeTitle}>Compose Mail</Text>
              <Text style={s.composeSub}>Create a new email</Text>
            </View>
            <View style={s.envelopeArt}>
              <Ionicons name="mail" size={46} color="rgba(255,255,255,0.82)" />
            </View>
          </View>
        </LinearGradient>

        <View style={s.bodyWrap}>
          <View style={s.fieldsCard}>
            <View style={s.fieldRow}>
              <Text numberOfLines={1} style={[s.fieldLabel, { width: 36 }]}>From</Text>
              <Image source={require('../../assets/rasel.jpg')} style={s.avatar} />
              <Text numberOfLines={1} style={s.fromText}>
                <Text style={s.fromName}>Md Rasel </Text>
                <Text style={s.fromEmail}>&lt;{from}&gt;</Text>
              </Text>
              <Pressable onPress={() => setPanel('from')} accessibilityLabel="Choose sender" hitSlop={8}>
                <Ionicons name="chevron-down" size={17} color={colors.ink} />
              </Pressable>
            </View>
            <View style={s.divider} />

            <View style={[s.fieldRow, { minHeight: 56 }]}>
              <Text style={[s.fieldLabel, { width: 32 }]}>To</Text>
              <View style={s.chips}>
                {recipients.map((email, index) => (
                  <View key={email} style={s.chip}>
                    <View style={[s.chipAvatar, { backgroundColor: recipientColors[index % recipientColors.length] }]}>
                      <Text style={s.chipInitial}>{email[0].toUpperCase()}</Text>
                    </View>
                    <Text numberOfLines={1} style={s.chipText}>{email}</Text>
                    <Pressable onPress={() => changeRecipients(recipients.filter((x) => x !== email))} accessibilityLabel={`Remove ${email}`} hitSlop={6}>
                      <Ionicons name="close" size={12} color={colors.ink} />
                    </Pressable>
                  </View>
                ))}
              </View>
              <Pressable onPress={() => setAddingRecipient(!addingRecipient)} accessibilityLabel="Add recipient" style={s.roundBtn}>
                <Ionicons name="person-add-outline" size={15} color={colors.purple} />
              </Pressable>
              <Pressable onPress={() => setShowCc(!showCc)} accessibilityLabel="Cc and Bcc" style={s.roundBtn}>
                <Ionicons name={showCc ? 'chevron-up' : 'chevron-down'} size={15} color={colors.ink} />
              </Pressable>
            </View>

            {addingRecipient ? (
              <>
                <View style={s.divider} />
                <View style={s.fieldRow}>
                  <Text style={[s.fieldLabel, { width: 32 }]}>Add</Text>
                  <TextInput value={newRecipient} onChangeText={setNewRecipient} placeholder="name@example.com"
                    autoCapitalize="none" keyboardType="email-address" placeholderTextColor={colors.muted} style={s.inlineInput}
                    onSubmitEditing={() => { if (newRecipient.includes('@')) { addRecipient(newRecipient.trim()); setNewRecipient(''); setAddingRecipient(false); } else toast('Enter a valid email'); }} />
                  <Pressable onPress={() => { if (newRecipient.includes('@')) { addRecipient(newRecipient.trim()); setNewRecipient(''); setAddingRecipient(false); } else toast('Enter a valid email'); }}
                    style={s.roundBtn} accessibilityLabel="Confirm recipient">
                    <Ionicons name="checkmark" size={15} color={colors.purple} />
                  </Pressable>
                </View>
              </>
            ) : null}
            {showCc ? (
              <>
                <View style={s.divider} />
                <View style={s.fieldRow}>
                  <Text style={[s.fieldLabel, { width: 32 }]}>Cc</Text>
                  <TextInput value={cc} onChangeText={setCc} placeholder="Add Cc" autoCapitalize="none" keyboardType="email-address"
                    placeholderTextColor={colors.muted} style={s.inlineInput} />
                </View>
                <View style={s.divider} />
                <View style={s.fieldRow}>
                  <Text style={[s.fieldLabel, { width: 32 }]}>Bcc</Text>
                  <TextInput value={bcc} onChangeText={setBcc} placeholder="Add Bcc" autoCapitalize="none" keyboardType="email-address"
                    placeholderTextColor={colors.muted} style={s.inlineInput} />
                </View>
              </>
            ) : null}
            <View style={s.divider} />

            <View style={s.fieldRow}>
              <Text style={[s.fieldLabel, { width: 56 }]}>Subject</Text>
              <TextInput value={subject} onChangeText={changeSubject} placeholder="Subject" placeholderTextColor={colors.muted} style={s.subjectInput} />
              <Pressable onPress={() => setPanel('priority')} accessibilityLabel="Priority" style={s.priorityBtn}>
                <Ionicons name="flag-outline" size={14} color="#f97316" />
                <Text style={s.priorityText}>{priority}</Text>
                <Ionicons name="chevron-down" size={11} color={colors.ink} />
              </Pressable>
            </View>
          </View>

          <View style={s.editorCard}>
            <View style={s.toolbar}>
              {toolButton('Undo', <Ionicons name="arrow-undo-outline" size={18} color={colors.ink} />, undo)}
              {toolButton('Redo', <Ionicons name="arrow-redo-outline" size={18} color={colors.ink} />, redo)}
              <Pressable onPress={() => { const next = fontSize === 15 ? 17 : fontSize === 17 ? 19 : 15; setFontSize(next); toast(`Text size ${next}`); }} accessibilityLabel="Text style" style={s.aaBtn}>
                <Text style={s.aaText}>Aa</Text>
                <Ionicons name="chevron-down" size={11} color={colors.ink} />
              </Pressable>
              {toolButton('Bold', <MaterialCommunityIcons name="format-bold" size={18} color={colors.ink} />, () => setFormat({ ...format, bold: !format.bold }), format.bold)}
              {toolButton('Italic', <MaterialCommunityIcons name="format-italic" size={18} color={colors.ink} />, () => setFormat({ ...format, italic: !format.italic }), format.italic)}
              {toolButton('Underline', <MaterialCommunityIcons name="format-underline" size={18} color={colors.ink} />, () => setFormat({ ...format, underline: !format.underline }), format.underline)}
              {toolButton('Strikethrough', <MaterialCommunityIcons name="format-strikethrough" size={18} color={colors.ink} />, () => setFormat({ ...format, strike: !format.strike }), format.strike)}
              <View style={s.toolDivider} />
              {toolButton('Bulleted list', <MaterialCommunityIcons name="format-list-bulleted" size={18} color={colors.ink} />, () => insertList(false))}
              {toolButton('Numbered list', <MaterialCommunityIcons name="format-list-numbered" size={18} color={colors.ink} />, () => insertList(true))}
              {toolButton('Align text', <MaterialCommunityIcons name={`format-align-${align}` as never} size={18} color={colors.ink} />, cycleAlign)}
              <View style={s.toolDivider} />
              {toolButton('Attach file', <Ionicons name="attach" size={18} color={colors.ink} />, () => addAttachment('project-update.pdf'))}
              {toolButton('More formatting', <Ionicons name="ellipsis-horizontal" size={18} color={colors.ink} />, () => setPanel('more'))}
            </View>
            <View style={s.divider} />
            <View style={s.editorArea}>
              <View style={[s.editorWave, s.editorWaveOne]} />
              <View style={[s.editorWave, s.editorWaveTwo]} />
              {!body ? <View style={s.cursor} /> : null}
              <TextInput
                value={body}
                onChangeText={(next) => changeBody(next)}
                placeholder="Write your message..."
                placeholderTextColor="#6b6280"
                multiline
                textAlignVertical="top"
                style={[
                  s.bodyInput,
                  expanded && { minHeight: 320 },
                  { fontSize, lineHeight: fontSize + 7,
                    textAlign: align,
                    fontWeight: format.bold ? '800' : '400',
                    fontStyle: format.italic ? 'italic' : 'normal',
                    textDecorationLine: decoration,
                  },
                ]}
              />
              {attachments.length ? (
                <View style={s.attachmentRow}>
                  {attachments.map((name) => (
                    <Pressable key={name} onPress={() => setAttachments(attachments.filter((x) => x !== name))} style={s.attachmentChip}>
                      <Ionicons name="attach" size={12} color={colors.purple} />
                      <Text numberOfLines={1} style={s.attachmentText}>{name}</Text>
                      <Ionicons name="close" size={11} color={colors.muted} />
                    </Pressable>
                  ))}
                </View>
              ) : null}
              <View style={s.editorFloatBtns}>
                <Pressable onPress={aiImprove} accessibilityLabel="AI improve text" style={s.editorFloatBtn}>
                  <Text style={s.editorFloatText}>A</Text>
                  <Ionicons name="sparkles" size={9} color="#f59e0b" style={s.sparkle} />
                </Pressable>
                <Pressable onPress={() => setExpanded(!expanded)} accessibilityLabel="Expand editor" style={s.editorFloatBtn}>
                  <Ionicons name={expanded ? 'contract-outline' : 'expand-outline'} size={16} color={colors.purple} />
                </Pressable>
              </View>
            </View>
          </View>

          <View style={s.aiCard}>
            <LinearGradient colors={['#a855f7', '#7c3aed']} style={s.aiCatWrap}>
              <MewCat size={27} />
            </LinearGradient>
            <View style={s.aiCopy}>
              <Text numberOfLines={1} style={s.aiTitle}>AI Assistant</Text>
              <Text numberOfLines={1} style={s.aiSub}>Help you write better emails</Text>
            </View>
            <View style={s.aiDivider} />
            {aiButton('Write', 'sparkles-outline', aiWrite)}
            {aiButton('Improve', 'create-outline', aiImprove)}
            {aiButton('Tone', 'swap-horizontal-outline', aiTone)}
            {aiButton('Translate', 'globe-outline', aiTranslate)}
          </View>

          <View style={s.actionRow}>
            {actionTile('Attach Files', <Ionicons name="attach" size={23} color={colors.purple} />, () => addAttachment('project-update.pdf'))}
            {actionTile('Photos', <Ionicons name="image-outline" size={23} color={colors.purple} />, () => addAttachment('photo.jpg'))}
            {actionTile('From Cloud', <Ionicons name="cloud-outline" size={24} color={colors.purple} />, () => addAttachment('cloud-file.pdf'))}
            {actionTile('Signature', <MaterialCommunityIcons name="draw-pen" size={24} color={colors.purple} />, () => {
              if (!body.includes('Md Rasel\nrasel@mewhub.com')) changeBody(`${body.trim()}${body.trim() ? '\n\n' : ''}Best regards,\nMd Rasel\nrasel@mewhub.com`);
              toast('Signature added');
            })}
            {actionTile('Schedule', <Ionicons name="calendar-outline" size={23} color={colors.purple} />, () => setPanel('schedule'))}
            {actionTile('Encrypt', <Ionicons name={encrypted ? 'lock-closed' : 'lock-open-outline'} size={23} color={colors.purple} />, () => {
              setEncrypted(!encrypted);
              toast(encrypted ? 'Encryption off' : 'Encryption on');
            }, encrypted)}
          </View>

          <View style={s.bottomBar}>
            <Pressable onPress={discard} accessibilityLabel="Discard mail" style={s.bottomIconBtn}>
              <Ionicons name="trash-outline" size={21} color={colors.purple} />
            </Pressable>
            <Pressable onPress={() => { sync(); saveDraft(); }} accessibilityLabel="Save draft" style={s.bottomIconBtn}>
              <Ionicons name="save-outline" size={21} color={colors.purple} />
            </Pressable>
            <Pressable onPress={() => setPanel('more')} accessibilityLabel="More options" style={s.bottomIconBtn}>
              <Ionicons name="apps" size={20} color={colors.purple} />
            </Pressable>
            <View style={{ flex: 1 }} />
            <View style={[s.sendWrap, !valid && { opacity: 0.55 }]}>
              <LinearGradient colors={['#7c3aed', '#c026d3', '#f97316']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.sendGradient}>
                <Pressable onPress={() => doSend()} accessibilityLabel="Send" style={s.sendMain}>
                  <Ionicons name="send-outline" size={20} color="#fff" />
                  <Text style={s.sendText}>Send</Text>
                </Pressable>
                <View style={s.sendDivider} />
                <Pressable onPress={() => setPanel('schedule')} accessibilityLabel="Send options" style={s.sendChevron}>
                  <Ionicons name="chevron-down" size={19} color="#fff" />
                </Pressable>
              </LinearGradient>
            </View>
          </View>
        </View>
      </ScrollView>

      {panel ? (
        <View style={s.panelOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setPanel(null)} accessibilityLabel="Close panel" />
          <View style={s.panelCard}>
            <View style={s.panelHandle} />
            <Text style={s.panelTitle}>
              {panel === 'drafts' && 'Drafts'}
              {panel === 'templates' && 'Templates'}
              {panel === 'ai' && 'AI Assistant'}
              {panel === 'from' && 'Send from'}
              {panel === 'priority' && 'Priority'}
              {panel === 'schedule' && 'Schedule send'}
              {panel === 'more' && 'More options'}
            </Text>
            {panel === 'drafts' && (
              <>
                {panelOption('Save current draft', subject || 'No subject', () => { setPanel(null); sync(); saveDraft(); })}
                {panelOption('Project Update', 'alice@company.com, team@mewhub.com', () => {
                  changeRecipients(defaultRecipients);
                  changeSubject('Project Update');
                  setPanel(null);
                  toast('Draft opened');
                })}
              </>
            )}
            {panel === 'templates' && (
              <>
                {panelOption('Project update', 'Status, next steps and review request', () => { changeSubject('Project Update'); aiWrite(); })}
                {panelOption('Meeting follow-up', 'Decisions and action items', () => {
                  changeSubject('Meeting Follow-up');
                  changeBody('Hi team,\n\nThank you for the meeting. Here are the decisions and next action items for everyone.\n\nBest regards,\nMd Rasel');
                  setPanel(null);
                })}
                {panelOption('Introduction', 'Warm first message', () => {
                  changeSubject('Introduction');
                  changeBody('Hello,\n\nI wanted to introduce myself and share how we can work together.\n\nBest regards,\nMd Rasel\nrasel@mewhub.com');
                  setPanel(null);
                })}
              </>
            )}
            {panel === 'ai' && (
              <>
                {panelOption('Write for me', 'Draft a complete mail', aiWrite)}
                {panelOption('Improve writing', 'Clearer and more professional', () => { aiImprove(); setPanel(null); })}
                {panelOption('Change tone', 'Warm and professional', () => { aiTone(); setPanel(null); })}
                {panelOption('Translate', 'Translate to English', aiTranslate)}
              </>
            )}
            {panel === 'from' && (
              <>
                {panelOption('Md Rasel', 'rasel@mewhub.com', () => { setFrom('rasel@mewhub.com'); setPanel(null); })}
                {panelOption('MewHub Team', 'team@mewhub.com', () => { setFrom('team@mewhub.com'); setPanel(null); })}
              </>
            )}
            {panel === 'priority' && (['Low', 'Normal', 'High'] as const).map((level) =>
              panelOption(level, level === priority ? 'Selected' : 'Set message priority', () => { setPriority(level); setPanel(null); }),
            )}
            {panel === 'schedule' && scheduleOptions.map((option) =>
              panelOption(option, 'Send at this time', () => doSend(option)),
            )}
            {panel === 'more' && (
              <>
                {panelOption('Add Cc / Bcc', showCc ? 'Hide Cc and Bcc fields' : 'Show Cc and Bcc fields', () => { setShowCc(!showCc); setPanel(null); })}
                {panelOption(encrypted ? 'Turn encryption off' : 'Encrypt mail', 'Protect this message', () => { setEncrypted(!encrypted); setPanel(null); })}
                {panelOption('Save draft', 'Keep this mail for later', () => { setPanel(null); sync(); saveDraft(); })}
                {panelOption('Discard mail', 'Delete this compose session', discard)}
              </>
            )}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const cardShadow = {
  shadowColor: '#7c3aed',
  shadowOpacity: 0.1,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 5 },
  elevation: 2,
} as const;

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f8f3ff' },
  scroll: { flexGrow: 1, paddingBottom: 14 },
  header: { minHeight: 176, paddingHorizontal: 12, paddingTop: 14, paddingBottom: 16, overflow: 'hidden' },
  wave: { position: 'absolute', borderRadius: 999, transform: [{ rotate: '-8deg' }] },
  waveOne: { width: 330, height: 120, right: -90, bottom: -72, backgroundColor: 'rgba(236,72,153,0.34)' },
  waveTwo: { width: 300, height: 105, right: -55, bottom: -76, backgroundColor: 'rgba(192,132,252,0.42)' },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 7, zIndex: 2 },
  backBtn: { width: 21, height: 42, alignItems: 'flex-start', justifyContent: 'center', flex: 'none' as never },
  postOffice: { color: '#fff', fontSize: 18, fontWeight: '900', letterSpacing: -0.4 },
  topAction: {
    minWidth: 48, height: 48, paddingHorizontal: 5, borderRadius: 15, alignItems: 'center', justifyContent: 'center', gap: 2,
    backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', flex: 'none' as never,
  },
  topActionActive: { backgroundColor: 'rgba(168,85,247,0.72)', borderColor: 'rgba(255,255,255,0.28)' },
  topActionText: { color: '#fff', fontSize: 9.5, fontWeight: '800' },
  composeTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18, zIndex: 2 },
  pencilTile: {
    width: 48, height: 48, borderRadius: 15, alignItems: 'center', justifyContent: 'center', flex: 'none' as never,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)',
  },
  composeTitle: { color: '#fff', fontSize: 26, lineHeight: 30, fontWeight: '900', letterSpacing: -0.6 },
  composeSub: { color: 'rgba(255,255,255,0.92)', fontSize: 14, marginTop: 2 },
  envelopeArt: {
    width: 76, height: 54, borderRadius: 13, alignItems: 'center', justifyContent: 'center', flex: 'none' as never,
    backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.24)',
  },
  bodyWrap: { flex: 1, paddingHorizontal: 8, paddingTop: 10, gap: 10 },
  fieldsCard: { backgroundColor: '#fff', borderRadius: 22, paddingHorizontal: 8, borderWidth: 1, borderColor: '#eadfff', ...cardShadow },
  fieldRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 5 },
  fieldLabel: { color: '#2e2450', fontSize: 13, fontWeight: '700', flex: 'none' as never },
  avatar: { width: 32, height: 32, borderRadius: 10, flex: 'none' as never },
  fromText: { flex: 1, minWidth: 0, fontSize: 13 },
  fromName: { color: colors.ink, fontWeight: '900' },
  fromEmail: { color: colors.ink, fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#eee5ff' },
  chips: { flex: 1, minWidth: 0, flexDirection: 'row', flexWrap: 'nowrap', gap: 5 },
  chip: {
    flex: 1, minWidth: 0, minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: 3, paddingLeft: 2, paddingRight: 4,
    borderRadius: 999, backgroundColor: '#fbf8ff', borderWidth: 1, borderColor: '#e7dbff',
  },
  chipAvatar: { width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center', flex: 'none' as never },
  chipInitial: { color: '#fff', fontSize: 9, fontWeight: '900' },
  chipText: { flexShrink: 1, color: colors.ink, fontSize: 8.5, letterSpacing: -0.3, fontWeight: '700' },
  roundBtn: {
    width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flex: 'none' as never,
    backgroundColor: '#fbf8ff', borderWidth: 1, borderColor: '#e7dbff',
  },
  inlineInput: { flex: 1, minWidth: 0, color: colors.ink, fontSize: 14, paddingVertical: 8 },
  subjectInput: { flex: 1, minWidth: 0, color: colors.ink, fontSize: 14, fontWeight: '800', paddingVertical: 8 },
  priorityBtn: {
    height: 34, paddingHorizontal: 8, borderRadius: 999, flexDirection: 'row', alignItems: 'center', gap: 5, flex: 'none' as never,
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#eadfff', ...cardShadow,
  },
  priorityText: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  editorCard: { flex: 1, minHeight: 204, backgroundColor: '#fff', borderRadius: 22, borderWidth: 1, borderColor: '#eadfff', overflow: 'hidden', ...cardShadow },
  toolbar: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 9 },
  toolBtn: { width: 25, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flex: 'none' as never },
  toolBtnActive: { backgroundColor: colors.soft },
  aaBtn: {
    height: 32, paddingHorizontal: 8, borderRadius: 999, flexDirection: 'row', alignItems: 'center', gap: 2, flex: 'none' as never,
    backgroundColor: '#fbf8ff', borderWidth: 1, borderColor: '#eadfff',
  },
  aaText: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  toolDivider: { width: 1, height: 27, backgroundColor: '#e7dbff', flex: 'none' as never },
  editorArea: { flex: 1, minHeight: 150, position: 'relative', overflow: 'hidden' },
  editorWave: { position: 'absolute', borderRadius: 999, transform: [{ rotate: '-9deg' }] },
  editorWaveOne: { width: 300, height: 105, right: -105, bottom: -68, backgroundColor: 'rgba(216,180,254,0.34)' },
  editorWaveTwo: { width: 270, height: 92, right: -72, bottom: -70, backgroundColor: 'rgba(240,171,252,0.28)' },
  cursor: { position: 'absolute', left: 14, top: 17, width: 2.5, height: 24, borderRadius: 2, backgroundColor: colors.purple, zIndex: 2 },
  bodyInput: { flex: 1, minHeight: 150, paddingHorizontal: 23, paddingTop: 14, paddingBottom: 52, color: colors.ink, fontSize: 15, lineHeight: 22, zIndex: 1 },
  attachmentRow: { position: 'absolute', left: 12, right: 96, bottom: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 6, zIndex: 3 },
  attachmentChip: {
    maxWidth: 160, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 6,
    borderRadius: 999, backgroundColor: '#f5efff', borderWidth: 1, borderColor: '#e7dbff',
  },
  attachmentText: { flexShrink: 1, color: colors.ink, fontSize: 11, fontWeight: '700' },
  editorFloatBtns: { position: 'absolute', right: 12, bottom: 12, flexDirection: 'row', gap: 8, zIndex: 3 },
  editorFloatBtn: {
    width: 35, height: 35, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flex: 'none' as never,
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#eadfff', ...cardShadow,
  },
  editorFloatText: { color: colors.purple, fontSize: 16, fontWeight: '900' },
  sparkle: { position: 'absolute', right: 5, top: 5 },
  aiCard: {
    minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, paddingVertical: 7,
    backgroundColor: '#fff', borderRadius: 21, borderWidth: 1, borderColor: '#eadfff', ...cardShadow,
  },
  aiCatWrap: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', flex: 'none' as never },
  aiCopy: { width: 74, minWidth: 0, flex: 'none' as never },
  aiTitle: { color: colors.purple, fontSize: 11.5, fontWeight: '900' },
  aiSub: { color: colors.ink, fontSize: 6.1, letterSpacing: -0.3, marginTop: 2 },
  aiDivider: { width: 1, height: 36, backgroundColor: '#e7dbff', flex: 'none' as never },
  aiBtn: {
    flexBasis: 0, minWidth: 0, minHeight: 34, paddingHorizontal: 2, borderRadius: 999, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2,
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#eadfff', ...cardShadow,
  },
  aiBtnText: { color: colors.ink, fontSize: 8.5, fontWeight: '800' },
  actionRow: { flexDirection: 'row', gap: 7 },
  actionTile: {
    flex: 1, minWidth: 0, height: 78, borderRadius: 18, alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 2,
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#eadfff', ...cardShadow,
  },
  actionTileActive: { backgroundColor: colors.soft, borderColor: '#c4b5fd' },
  actionTileText: { color: colors.ink, fontSize: 8.8, letterSpacing: -0.2, fontWeight: '800', textAlign: 'center' },
  bottomBar: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 9 },
  bottomIconBtn: {
    width: 50, height: 50, borderRadius: 17, alignItems: 'center', justifyContent: 'center', flex: 'none' as never,
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#eadfff', ...cardShadow,
  },
  sendWrap: { width: 160, height: 52, borderRadius: 26, overflow: 'hidden', flex: 'none' as never, ...cardShadow },
  sendGradient: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  sendMain: { flex: 1, height: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  sendText: { color: '#fff', fontSize: 17, fontWeight: '900' },
  sendDivider: { width: 1, height: 34, backgroundColor: 'rgba(255,255,255,0.45)', flex: 'none' as never },
  sendChevron: { width: 40, height: '100%', alignItems: 'center', justifyContent: 'center', flex: 'none' as never },
  panelOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(30,16,51,0.42)', justifyContent: 'flex-end', zIndex: 80 },
  panelCard: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 24 },
  panelHandle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: '#ddd6fe', marginBottom: 14 },
  panelTitle: { color: colors.ink, fontSize: 21, fontWeight: '900', marginBottom: 8 },
  panelOption: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: '#f1e9ff' },
  panelOptionTitle: { color: colors.ink, fontSize: 15.5, fontWeight: '800' },
  panelOptionSub: { color: colors.muted, fontSize: 12.5, marginTop: 2 },
});
