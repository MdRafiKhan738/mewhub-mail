# MewHub Mail — Post Office

React Native + Expo + TypeScript frontend for MewHub Mail, built from the
Post Office reference UI: purple playful mail client for
**Md Rasel · rasel@mewhub.com**.

Frontend only with complete interactive demo data. Every control works:
search, filters, folders, star, read, archive/spam/trash, reply/forward,
compose/send/schedule/drafts, AI Agent summaries and draft replies,
settings, calendar, meet (lobby, real web camera/mic preview, screen
share, chat, participants, captions, raise hand, leave/rejoin), tasks,
contacts, templates, labels, custom folders, storage and security.
Navigation: bottom tabs are roots (history cleared), every other screen
pushes with a visible back button, Android hardware back is handled, and
no screen can strand the user.

## Run

```bash
npm install
npm start          # Expo Go / dev client
npm run web        # browser
npm run typecheck  # TypeScript strict
npm run export:web # static web export in dist/
```

## Structure

```text
App.tsx                 # entry — re-exports src/App
src/
  App.tsx               # root shell: state + screen switching only
  screens/              # every screen its own .tsx
    HomeScreen.tsx  FoldersScreen.tsx  MailDetailScreen.tsx
    ComposeScreen.tsx  AiAgentScreen.tsx  SettingsScreen.tsx
    CalendarScreen.tsx  MeetScreen.tsx  TasksScreen.tsx
    MoreScreen.tsx  NotificationsScreen.tsx  SignInScreen.tsx  index.ts
  components/           # ui.tsx (Logo/Avatar/MailRow/BottomNav/Toast), MewCat.tsx
  data/index.ts         # demo seeds — BACKEND SWAP POINT
  types/index.ts        # Mail, FolderId, Screen, Task, Event, Contact…
  theme/index.ts        # colours + shared styles
  utils/index.ts        # storage, uid, summarize
assets/  app.json  eas.json  babel.config.js  tsconfig.json
```

## Backend wiring

Replace the seeds in `src/data/index.ts` with MewHub Mail API responses
(mail list, folders, contacts, calendar, tasks). Screens already consume
typed models from `src/types/index.ts`; no UI changes needed. Real
IMAP/SMTP, push notifications, attachments upload and AI inference are
backend/native work — the UI flows for all of them are in place.
