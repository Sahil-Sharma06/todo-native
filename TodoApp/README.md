# TodoApp

A React Native (CLI + TypeScript) to-do application with user authentication, built for Android. State is managed with **Zustand**, UI is styled with **NativeWind** (Tailwind for RN) using shadcn-style primitives, and the design follows a clean light/dark aesthetic.

> **Persistence note:** This build runs fully offline — auth and tasks are persisted locally via AsyncStorage behind a swappable service layer (`src/services/`). A NestJS + MongoDB backend can be dropped in by replacing only those service files; no store or UI changes required.

## Features

- Email / password **registration** and **login** with client-side validation
- **Add / edit / delete** tasks (title, description, deadline, priority, tags)
- **Mark complete** with a tap; tasks grouped into **Today / Upcoming / Completed**
- **Summary stat cards** (Today / Upcoming / Done counts)
- **Priority** indicator dots (high = red, medium = amber, low = blue)
- **Dark mode** toggle in the header (in-app, not tied to OS)
- **Priority + deadline sort** algorithm within each section
- Session + theme **persisted** across launches

## Tech Stack

| Concern | Choice |
| --- | --- |
| Framework | React Native CLI + TypeScript |
| State | Zustand (+ `persist` middleware) |
| Styling | NativeWind (Tailwind CSS) |
| UI primitives | shadcn-style components (`src/components/ui`) |
| Navigation | React Navigation (native-stack) |
| Icons | lucide-react-native |
| Storage | AsyncStorage |
| Dates | date-fns |

## Project Structure

```
src/
├── App.tsx                 # Root: providers + navigator
├── components/
│   ├── ui/                 # Button, Input, Card, Text primitives
│   └── tasks/              # TaskCard, StatCard, TaskSection, AddTaskSheet, ...
├── screens/
│   ├── auth/               # LoginScreen, RegisterScreen
│   └── HomeScreen.tsx
├── navigation/             # RootNavigator, AuthStack, MainStack, types
├── store/                  # authStore, taskStore, uiStore (Zustand)
├── services/               # storage, authService, taskService (swappable)
├── utils/                  # dateUtils, priorityUtils, validation
├── theme/                  # colors, ThemeProvider
├── types/                  # shared domain types
└── lib/                    # cn() class-name helper
```

## Getting Started

### Prerequisites
- Node ≥ 22
- JDK 17 (RN 0.87 does not build cleanly on JDK 24)
- Android Studio + an Android SDK (API 34/35) and an emulator/AVD
- Watchman (`brew install watchman`)

### Install
```bash
npm install --legacy-peer-deps
```

### Run (Android)
```bash
# Terminal 1 — Metro bundler
npm start

# Terminal 2 — build & launch on emulator/device
npm run android
```

### Scripts
```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm test            # jest
```

## Notes for Reviewers

- **State management:** three focused Zustand stores; derived data (today/upcoming/completed groups, counts) lives in pure selectors in `taskStore.ts` so components stay presentational.
- **Auth flow:** `RootNavigator` swaps the Auth and Main stacks based on `accessToken`, and waits for persisted-session hydration to avoid a login-screen flash.
- **Swappable backend:** `authService` / `taskService` expose interfaces that mirror a REST client — see the comments at the top of each file.
