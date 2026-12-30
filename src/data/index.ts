import type { ContactItem, EventItem, FolderId, Mail, TaskItem } from '../types';

/**
 * Backend swap point.
 * The UI is complete and interactive with demo data. The backend team can
 * replace these seeds with API responses (IMAP/SMTP or MewHub Mail API)
 * without touching the screens.
 */
export const account = { name: 'Md Rasel', email: 'rasel@mewhub.com' };

export const folderMeta: { id: FolderId; label: string; icon: string; color: string }[] = [
  { id: 'important', label: 'Important', icon: 'star', color: '#f59e0b' },
  { id: 'official', label: 'Official', icon: 'briefcase', color: '#2563eb' },
  { id: 'clients', label: 'Clients', icon: 'people', color: '#22c55e' },
  { id: 'marketing', label: 'Marketing', icon: 'megaphone', color: '#f97316' },
  { id: 'personal', label: 'Personal', icon: 'person', color: '#ef4444' },
  { id: 'spam', label: 'Spam', icon: 'shield', color: '#7c3aed' },
  { id: 'archive', label: 'Archive', icon: 'archive', color: '#8b5cf6' },
  { id: 'trash', label: 'Trash', icon: 'trash', color: '#ef4444' },
  { id: 'sent', label: 'Sent', icon: 'send', color: '#06b6d4' },
  { id: 'drafts', label: 'Drafts', icon: 'create', color: '#a855f7' },
  { id: 'scheduled', label: 'Scheduled', icon: 'time', color: '#ec4899' },
];

const m = (partial: Partial<Mail> & Pick<Mail, 'id' | 'sender' | 'subject'>): Mail => ({
  email: 'hello@example.com', preview: '', body: '', time: '09:00', folder: 'inbox',
  unread: true, starred: false, important: false, color: '#7c3aed',
  initial: partial.sender.slice(0, 1), labels: [], ...partial,
});

export const seedMails: Mail[] = [
  m({ id: '1', sender: 'Apple', email: 'no-reply@apple.com', subject: 'Your Apple ID was used to sign in', preview: 'Your Apple ID was used to sign in on a new device…', body: 'Dear Md Rasel,\n\nYour Apple ID was used to sign in to iCloud on a new device. If this was you, no action is needed. If you do not recognise this activity, secure your account immediately.\n\n— Apple', time: '18:32', verified: true, color: '#111827', initial: '', labels: ['Security'], important: true }),
  m({ id: '2', sender: 'Transpak HR', email: 'hr@transpak.example', subject: 'Monthly HR Update — December', preview: 'Monthly HR Update: holidays, payroll and policy…', body: 'Hello team,\n\nThis month’s HR update covers the holiday calendar, payroll dates and the updated leave policy. Please review the attached summary before Friday.\n\n— Transpak HR', time: '16:20', color: '#ef4444', initial: 'T', folder: 'official', labels: ['HR'], attachment: 'HR-Update-December.pdf' }),
  m({ id: '3', sender: 'Booking.com', email: 'noreply@booking.com', subject: 'Your booking confirmation', preview: 'Your booking confir… Dhaka stay, 2 nights', body: 'Your booking is confirmed.\n\nProperty: Dhaka City Hotel\nCheck-in: Friday, 3:00 PM\nGuests: 2\n\nManage your booking anytime from your account.\n\n— Booking.com', time: '14:05', color: '#1d4ed8', initial: 'B.', folder: 'personal', labels: ['Travel'] }),
  m({ id: '4', sender: 'Client – Mixubites', email: 'hello@mixubites.example', subject: 'New partnership proposal', preview: 'New partnership pro… let’s discuss this week', body: 'Hi Rasel,\n\nWe loved the MewHub demo. We would like to discuss a partnership for mail, calendar and AI agent rollout across our team. Are you available Thursday afternoon?\n\nBest,\nMixubites Team', time: '12:11', color: '#9333ea', initial: 'M', folder: 'clients', important: true, starred: true, labels: ['Client', 'Deal'] }),
  m({ id: '5', sender: 'Google', email: 'no-reply@accounts.google.com', subject: 'Security alert for your account', preview: 'Security alert for you… new sign-in detected', body: 'A new sign-in to your Google Account was detected. If this was you, you can ignore this message. Otherwise, review your account activity now.\n\n— Google', time: '10:24', color: '#ffffff', initial: 'G', labels: ['Security'], important: true }),
  m({ id: '6', sender: 'Amazon', email: 'auto-confirm@amazon.com', subject: 'Your order has been shipped', preview: 'Your order has been … arriving tomorrow', body: 'Good news — your order has shipped and arrives tomorrow. Track your package from your orders page.\n\n— Amazon', time: '09:17', color: '#f59e0b', initial: 'a', folder: 'personal', labels: ['Orders'] }),
  m({ id: '7', sender: 'MewHub Team', email: 'team@mewhub.com', subject: 'Welcome to MewHub Mail', preview: 'Your Post Office is ready — AI Agent included', body: 'Welcome to MewHub Mail, Rasel.\n\nYour Post Office includes smart folders, AI summaries, schedule send, templates, calendar, meet and tasks — all in one place.\n\n— MewHub Team', time: '08:40', color: '#7c3aed', initial: 'M', starred: true, labels: ['MewHub'] }),
  m({ id: '8', sender: 'Design Weekly', email: 'news@designweekly.example', subject: '10 mail UI patterns users love', preview: 'Smart folders, snooze, AI triage and more…', body: 'This week: smart folders, snooze, AI triage, one-tap unsubscribe and the return of playful purple interfaces.\n\n— Design Weekly', time: 'Yesterday', color: '#ec4899', initial: 'D', folder: 'marketing', unread: false }),
  m({ id: '9', sender: 'Finance', email: 'finance@mewhub.com', subject: 'Invoice #1042 paid', preview: 'Payment received — thank you', body: 'Invoice #1042 has been paid in full. Receipt attached for your records.\n\n— Finance', time: 'Yesterday', color: '#059669', initial: 'F', folder: 'official', unread: false, attachment: 'Invoice-1042.pdf' }),
  m({ id: '10', sender: 'Sara', email: 'sara@mewhub.com', subject: 'Post Office UI — final review', preview: 'Purple, playful, every button alive. Ship it?', body: 'Hi Rasel,\n\nThe Post Office UI is ready for final review: folders, AI Agent, smart filters, schedule send and storage — every control working in the demo.\n\n— Sara', time: 'Mon', color: '#db2777', initial: 'S', folder: 'clients', starred: true, important: true }),
];

export const seedTasks: TaskItem[] = [
  { id: 't1', title: 'Reply to Mixubites partnership mail', due: 'Today · 5 PM', done: false },
  { id: 't2', title: 'Review HR policy update', due: 'Tomorrow', done: false },
  { id: 't3', title: 'Confirm Dhaka hotel check-in', due: 'Friday', done: true },
];

export const seedEvents: EventItem[] = [
  { id: 'e1', title: 'Mixubites partnership call', when: 'Thu · 3:00 PM', place: 'MewHub Meet' },
  { id: 'e2', title: 'Team standup', when: 'Tomorrow · 10:00 AM', place: 'Office' },
  { id: 'e3', title: 'Product review — Post Office', when: 'Fri · 4:30 PM', place: 'Meet link in mail' },
];

export const seedContacts: ContactItem[] = [
  { id: 'c1', name: 'Sara', email: 'sara@mewhub.com', role: 'Product · MewHub', color: '#db2777' },
  { id: 'c2', name: 'Mixubites Team', email: 'hello@mixubites.example', role: 'Client', color: '#9333ea' },
  { id: 'c3', name: 'Transpak HR', email: 'hr@transpak.example', role: 'HR', color: '#ef4444' },
  { id: 'c4', name: 'Finance', email: 'finance@mewhub.com', role: 'Billing', color: '#059669' },
];

export const templates = [
  { id: 'tp1', name: 'Meeting follow-up', subject: 'Great speaking today', body: 'Hi,\n\nGreat speaking today. Sharing the summary and next steps below. Let me know if anything needs changing.\n\nBest,\nMd Rasel' },
  { id: 'tp2', name: 'Proposal intro', subject: 'Proposal for your team', body: 'Hello,\n\nThank you for your interest in MewHub. Here is a short proposal covering scope, timeline and next steps.\n\nBest,\nMd Rasel' },
  { id: 'tp3', name: 'Thank you', subject: 'Thank you', body: 'Hi,\n\nThank you for your time and trust. I really appreciate it.\n\nWarm regards,\nMd Rasel' },
];
