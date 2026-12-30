import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SafeAreaView, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { BottomNav, Toast } from './components/ui';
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
  const go = (next: Screen) => { if (next !== screen) { setHistory((h) => [...h.slice(-19), screen]); setScreen(next); } };
  const back = () => {
    setHistory((h) => {
      const prev = h[h.length - 1];
      setScreen(prev && prev !== screen ? prev : 'home');
      return h.slice(0, -1);
    });
  };
  const backHome = back;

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
    if (q) list = mails.filter((m) => `${m.sender} ${m.email} ${m.subject} ${m.preview} ${m.labels.join(' ')}`.toLowerCase().includes(q));
    return list;
  }, [mails, folder, filter, query]);

  const selected = mails.find((m) => m.id === selectedId) || null;
  const unreadCount = mails.filter((m) => m.unread && m.folder !== 'trash' && m.folder !== 'spam').length;

  const openMail = (mail: Mail) => {
    setMails(mails.map((m) => m.id === mail.id ? { ...m, unread: false } : m));
    setSelectedId(mail.id);
    go('detail');
  };
  const toggleStar = (id: string) => setMails(mails.map((m) => m.id === id ? { ...m, starred: !m.starred } : m));
  const moveMail = (id: string, target: FolderId, label: string) => {
    setMails(mails.map((m) => m.id === id ? { ...m, folder: target, unread: false } : m));
    toast(label);
    setScreen('home');
  };
  const pickFolder = (next: FolderId | 'inbox', label: string) => {
    setFolder(next);
    setFolderLabel(label);
    setFilter('all');
    setQuery('');
    setScreen('home');
  };
  const composeWith = (next: ComposeDraft) => { setDraft(next); go('compose'); };
  const openMore = (section: MoreSection) => { setMoreSection(section); go('more'); };

  const sendMail = (scheduledFor?: string) => {
    const sent: Mail = {
      id: uid(), sender: 'Md Rasel', email: draft.to, subject: draft.subject,
      preview: draft.body.slice(0, 60), body: draft.body, time: scheduledFor || 'Now',
      folder: scheduledFor ? 'scheduled' : 'sent', unread: false, starred: false,
      important: false, color: '#7c3aed', initial: 'R', labels: scheduledFor ? ['Scheduled'] : ['Sent'],
    };
    setMails([sent, ...mails]);
    setDraft(emptyDraft);
    toast(scheduledFor ? `Scheduled for ${scheduledFor}` : 'Mail sent');
    setScreen('home');
  };
  const saveDraft = () => {
    if (!draft.subject && !draft.body && !draft.to) { toast('Draft is empty'); return; }
    setMails([{
      id: uid(), sender: 'Md Rasel', email: draft.to || 'No recipient', subject: draft.subject || '(No subject)',
      preview: draft.body.slice(0, 60), body: draft.body, time: 'Now', folder: 'drafts',
      unread: false, starred: false, important: false, color: '#a855f7', initial: 'R', labels: ['Draft'],
    }, ...mails]);
    setDraft(emptyDraft);
    toast('Draft saved');
    setScreen('home');
  };

  return (
    <SafeAreaView style={[s.safe, screen === 'compose' && { backgroundColor: '#4c1d95' }]}>
      <StatusBar style={screen === 'compose' ? 'light' : 'dark'} />
      <View style={s.phone}>
        {screen === 'home' && (
          <HomeScreen mails={visibleMails} filter={filter} setFilter={setFilter}
            query={query} setQuery={setQuery} folderLabel={folderLabel}
            openMail={openMail} toggleStar={toggleStar} go={go} toast={toast} unreadCount={unreadCount}
            onBackFolder={() => pickFolder('inbox', 'Inbox')} />
        )}
        {screen === 'folders' && (
          <FoldersScreen counts={counts} pickFolder={pickFolder} go={go} openMore={openMore} toast={toast} back={back} />
        )}
        {screen === 'detail' && selected && (
          <MailDetailScreen mail={selected} back={backHome} toggleStar={toggleStar}
            move={moveMail} composeWith={composeWith} toast={toast} />
        )}
        {screen === 'compose' && (
          <ComposeScreen draft={draft} setDraft={setDraft} back={backHome}
            send={sendMail} saveDraft={saveDraft} toast={toast} />
        )}
        {screen === 'ai' && <AiAgentScreen back={backHome} mails={mails} composeWith={composeWith} toast={toast} />}
        {screen === 'settings' && (
          <SettingsScreen back={backHome} settings={settings} setSettings={setSettings} openMore={openMore} toast={toast} />
        )}
        {screen === 'calendar' && <CalendarScreen back={backHome} events={events} setEvents={setEvents} toast={toast} />}
        {screen === 'meet' && <MeetScreen back={backHome} toast={toast} />}
        {screen === 'tasks' && <TasksScreen back={backHome} tasks={tasks} setTasks={setTasks} toast={toast} />}
        {screen === 'notifications' && (
          <NotificationsScreen back={backHome} mails={mails} openMail={openMail}
            markAllRead={() => { setMails(mails.map((m) => ({ ...m, unread: false }))); toast('All mail marked read'); }} />
        )}
        {screen === 'more' && (
          <MoreScreen section={moreSection} setSection={setMoreSection} back={backHome} go={go}
            mails={mails} contacts={contacts} setContacts={setContacts} composeWith={composeWith} toast={toast} />
        )}
        {screen !== 'compose' ? (
          <BottomNav screen={screen} go={go} onCompose={() => composeWith(emptyDraft)} />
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
