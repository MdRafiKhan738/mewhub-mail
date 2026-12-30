import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { BottomNav, Toast } from './components/ui';
import { MewCat } from './components/MewCat';
import { seedContacts, seedEvents, seedMails, seedTasks } from './data';
import { AiAgentScreen } from './screens/AiAgentScreen';
import { CalendarScreen } from './screens/CalendarScreen';
import { ComposeScreen } from './screens/ComposeScreen';
import { FoldersScreen } from './screens/FoldersScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MailDetailScreen } from './screens/MailDetailScreen';
import { MeetScreen } from './screens/MeetScreen';
import { MoreScreen } from './screens/MoreScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { SettingsScreen, type SettingsState } from './screens/SettingsScreen';
import { SignInScreen } from './screens/SignInScreen';
import { TasksScreen } from './screens/TasksScreen';
import { colors } from './theme';
import type { ComposeDraft, FolderId, Mail, MailFilter, MoreSection, Screen } from './types';
import { load, save, uid } from './utils';

const emptyDraft: ComposeDraft = { to: '', subject: '', body: '' };

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [mails, setMails] = useState<Mail[]>(() => load('mails', seedMails));
  const [tasks, setTasks] = useState(() => load('tasks', seedTasks));
  const [events, setEvents] = useState(() => load('events', seedEvents));
  const [contacts, setContacts] = useState(() => load('contacts', seedContacts));
  const [settings, setSettings] = useState<SettingsState>(() => load('settings', {
    notifications: true, smartFilters: true, aiSummary: true,
    readReceipts: false, signature: true, twoFactor: true,
  }));
  const [filter, setFilter] = useState<MailFilter>('recent');
  const [query, setQuery] = useState('');
  const [folder, setFolder] = useState<FolderId | 'inbox'>('inbox');
  const [folderLabel, setFolderLabel] = useState('Inbox');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ComposeDraft>(emptyDraft);
  const [moreSection, setMoreSection] = useState<MoreSection>('schedule');
  const [toastText, setToastText] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { save('mails', mails); }, [mails]);
  useEffect(() => { save('tasks', tasks); }, [tasks]);
  useEffect(() => { save('events', events); }, [events]);
  useEffect(() => { save('contacts', contacts); }, [contacts]);
  useEffect(() => { save('settings', settings); }, [settings]);

  const toast = (text: string) => {
    setToastText(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastText(''), 2600);
  };

  const [history, setHistory] = useState<Screen[]>([]);
  // Push navigation: back returns to the real previous screen.
  const go = (next: Screen) => {
    if (next === screen) return;
    setHistory((h) => [...h.filter((s) => s !== next).slice(-19), screen]);
    setScreen(next);
  };
  // Root/tab navigation: history cleared, user can never get stuck in a loop.
  const goRoot = (next: Screen) => { setHistory([]); setScreen(next); };
  const back = () => {
    const prev = history[history.length - 1];
    setHistory(history.slice(0, -1));
    setScreen(prev && prev !== screen ? prev : 'home');
  };
  const backHome = back;
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen === 'home' || screen === 'signin') return false;
      back();
      return true;
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, history]);

  const counts = useMemo(() => {
    const result: Record<string, number> = {};
    mails.forEach((m) => {
      if (m.folder !== 'inbox') result[m.folder] = (result[m.folder] || 0) + 1;
      if (m.important && m.folder === 'inbox') result.important = (result.important || 0) + 1;
    });
    return result;
  }, [mails]);

  const visibleMails = useMemo(() => {
    let list = mails.filter((m) => {
      if (folder === 'inbox') return m.folder === 'inbox' || m.folder === 'official' || m.folder === 'clients' || m.folder === 'personal';
      if (folder === 'important') return m.important && m.folder !== 'trash' && m.folder !== 'spam';
      return m.folder === folder;
    });
    if (filter === 'unread') list = list.filter((m) => m.unread);
    if (filter === 'important') list = list.filter((m) => m.important);
    if (filter === 'starred') list = list.filter((m) => m.starred);
    if (filter === 'recent') list = list.slice(0, 8);
    const q = query.trim().toLowerCase();
    if (q) list = mails.filter((m) => (folder === 'trash' || folder === 'spam' || (m.folder !== 'trash' && m.folder !== 'spam'))
      && `${m.sender} ${m.email} ${m.subject} ${m.preview} ${m.body} ${m.labels.join(' ')}`.toLowerCase().includes(q));
    return list;
  }, [mails, folder, filter, query]);

  const selected = mails.find((m) => m.id === selectedId) || null;
  const unreadCount = mails.filter((m) => m.unread && m.folder !== 'trash' && m.folder !== 'spam').length;

  const openMail = (mail: Mail) => {
    setMails((prev) => prev.map((m) => m.id === mail.id ? { ...m, unread: false } : m));
    setSelectedId(mail.id);
    go('detail');
  };
  const toggleStar = (id: string) => setMails((prev) => prev.map((m) => m.id === id ? { ...m, starred: !m.starred } : m));
  const moveMail = (id: string, target: FolderId, label: string) => {
    setMails((prev) => prev.map((m) => m.id === id ? { ...m, folder: target, unread: false } : m));
    toast(label);
    goRoot('home');
  };
  const snoozeMail = (id: string) => {
    setMails((prev) => prev.map((m) => m.id === id
      ? { ...m, unread: false, labels: Array.from(new Set([...m.labels, 'Snoozed'])) } : m));
    toast('Snoozed until tomorrow 9 AM');
    goRoot('home');
  };
  const openSearch = (q: string, label: string) => {
    setFolder('inbox'); setFolderLabel(label); setFilter('all'); setQuery(q);
    goRoot('home');
  };
  const pickFolder = (next: FolderId | 'inbox', label: string) => {
    setFolder(next);
    setFolderLabel(label);
    setFilter('all');
    setQuery('');
    goRoot('home');
  };
  const composeWith = (next: ComposeDraft) => { setDraft(next); go('compose'); };
  const openMore = (section: MoreSection) => { setMoreSection(section); go('more'); };

  const sendMail = (scheduledFor?: string) => {
    const sent: Mail = {
      id: uid(), sender: 'Md Rasel', email: draft.to, subject: draft.subject,
      preview: draft.body.slice(0, 60), body: draft.body, time: scheduledFor || 'Now',
      folder: scheduledFor ? 'scheduled' : 'sent', unread: false, starred: false,
      important: draft.priority === 'High', color: '#7c3aed', initial: 'R',
      labels: [scheduledFor ? 'Scheduled' : 'Sent', ...(draft.priority && draft.priority !== 'Normal' ? [draft.priority] : [])],
      attachment: draft.attachment,
    };
    setMails((prev) => [sent, ...prev]);
    setDraft(emptyDraft);
    toast(scheduledFor ? `Scheduled for ${scheduledFor}` : 'Mail sent');
    goRoot('home');
  };
  const saveDraft = () => {
    if (!draft.subject && !draft.body && !draft.to) { toast('Draft is empty'); return; }
    setMails((prev) => [{
      id: uid(), sender: 'Md Rasel', email: draft.to || 'No recipient', subject: draft.subject || '(No subject)',
      preview: draft.body.slice(0, 60), body: draft.body, time: 'Now', folder: 'drafts' as FolderId,
      unread: false, starred: false, important: false, color: '#a855f7', initial: 'R', labels: ['Draft'],
      attachment: draft.attachment,
    }, ...prev]);
    setDraft(emptyDraft);
    toast('Draft saved');
    goRoot('home');
  };

  return (
    <SafeAreaView style={[s.safe, screen === 'compose' && { backgroundColor: '#4c1d95' }]}>
      <StatusBar style={screen === 'compose' ? 'light' : 'dark'} />
      <View style={s.phone}>
        {screen === 'home' && (
          <HomeScreen mails={visibleMails} filter={filter} setFilter={setFilter}
            query={query} setQuery={setQuery} folderLabel={folderLabel}
            openMail={openMail} toggleStar={toggleStar} go={go} toast={toast} unreadCount={unreadCount}
            onBackFolder={() => pickFolder('inbox', 'Inbox')} onCompose={() => composeWith(emptyDraft)} />
        )}
        {screen === 'folders' && (
          <FoldersScreen counts={counts} pickFolder={pickFolder} go={go} goHome={() => goRoot('home')} openMore={openMore} toast={toast} back={back} />
        )}
        {screen === 'detail' && selected && (
          <MailDetailScreen mail={selected} back={backHome} toggleStar={toggleStar}
            move={moveMail} snooze={snoozeMail} composeWith={composeWith} toast={toast} />
        )}
        {screen === 'detail' && !selected && (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24 }}>
            <MewCat size={64} />
            <Text style={{ fontSize: 19, fontWeight: '900', color: colors.ink }}>This mail is no longer here</Text>
            <Pressable onPress={() => goRoot('home')} style={{ backgroundColor: colors.purple, borderRadius: 16, paddingHorizontal: 22, paddingVertical: 13 }}>
              <Text style={{ color: '#fff', fontWeight: '900' }}>Back to Inbox</Text>
            </Pressable>
          </View>
        )}
        {screen === 'compose' && (
          <ComposeScreen draft={draft} setDraft={setDraft} back={backHome}
            send={sendMail} saveDraft={saveDraft} toast={toast} />
        )}
        {screen === 'ai' && <AiAgentScreen back={backHome} mails={mails} composeWith={composeWith} toast={toast} />}
        {screen === 'settings' && (
          <SettingsScreen back={backHome} settings={settings} setSettings={setSettings} openMore={openMore} toast={toast} signOut={() => goRoot('signin')} />
        )}
        {screen === 'calendar' && <CalendarScreen back={backHome} events={events} setEvents={setEvents} toast={toast} go={go} />}
        {screen === 'meet' && <MeetScreen back={backHome} goHome={() => goRoot('home')} toast={toast} />}
        {screen === 'tasks' && <TasksScreen back={backHome} tasks={tasks} setTasks={setTasks} toast={toast} />}
        {screen === 'notifications' && (
          <NotificationsScreen back={backHome} mails={mails} openMail={openMail}
            markAllRead={() => { setMails((prev) => prev.map((m) => ({ ...m, unread: false }))); toast('All mail marked read'); }} />
        )}
        {screen === 'more' && (
          <MoreScreen section={moreSection} setSection={setMoreSection} back={backHome} go={go}
            mails={mails} contacts={contacts} setContacts={setContacts} composeWith={composeWith} toast={toast} openSearch={openSearch} />
        )}
        {screen === 'signin' && (
          <SignInScreen toast={toast} onSignIn={() => { goRoot('home'); toast('Welcome back, Rasel'); }} />
        )}
        {screen !== 'compose' && screen !== 'signin' ? (
          <BottomNav screen={screen} go={goRoot} onCompose={() => composeWith(emptyDraft)} />
        ) : null}
        <Toast text={toastText} />
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  phone: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center', backgroundColor: colors.bg },
});
