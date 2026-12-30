export type Screen =
  | 'home' | 'folders' | 'detail' | 'compose' | 'ai' | 'settings'
  | 'calendar' | 'meet' | 'tasks' | 'more' | 'notifications' | 'signin';

export type FolderId =
  | 'inbox' | 'important' | 'official' | 'clients' | 'marketing'
  | 'personal' | 'spam' | 'archive' | 'trash' | 'sent' | 'drafts' | 'scheduled';

export type MailFilter = 'recent' | 'unread' | 'important' | 'starred' | 'all';

export interface Mail {
  id: string;
  sender: string;
  email: string;
  subject: string;
  preview: string;
  body: string;
  time: string;
  folder: FolderId;
  unread: boolean;
  starred: boolean;
  important: boolean;
  verified?: boolean;
  color: string;
  initial: string;
  labels: string[];
  attachment?: string;
}

export interface TaskItem { id: string; title: string; due: string; done: boolean; }
export interface EventItem { id: string; title: string; when: string; place: string; }
export interface ContactItem { id: string; name: string; email: string; role: string; color: string; }

export interface ComposeDraft {
  to: string;
  subject: string;
  body: string;
  scheduledFor?: string;
  attachment?: string;
  priority?: string;
}

export type MoreSection =
  | 'schedule' | 'templates' | 'labels' | 'contacts'
  | 'storage' | 'security' | 'help' | 'custom';
