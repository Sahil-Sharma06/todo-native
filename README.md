# todo-native

A React Native (CLI + TypeScript) to-do app with user authentication, built for Android. State is managed with **Zustand**, styled with **NativeWind** (Tailwind for RN) using shadcn-style primitives, with a clean light/dark design.

The app lives in [`TodoApp/`](./TodoApp). See [`TodoApp/README.md`](./TodoApp/README.md) for full docs and [`CLAUDE.md`](./CLAUDE.md) for the architecture/implementation notes.

## Quick start

```bash
cd TodoApp
npm install --legacy-peer-deps

# Terminal 1 — Metro bundler
npm start

# Terminal 2 — build & run on an Android emulator/device
npm run android
```

### Requirements
- Node ≥ 22
- Android Studio + Android SDK (API 34/35) + an emulator/AVD
- JDK 17 (Android Studio's bundled JDK works; this project's Gradle is already pinned to it)

## Highlights
- Email/password **register + login** with validation
- **Add / edit / delete** tasks (title, description, deadline, priority, tags)
- Tasks grouped into **Today / Upcoming / Completed** with summary stat cards
- **Dark mode** toggle, priority dots, priority+deadline sort
- Session + theme persisted; **swappable service layer** so a NestJS + MongoDB backend can drop in later
