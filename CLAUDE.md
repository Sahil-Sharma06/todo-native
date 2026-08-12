# ToDo App — CLAUDE.md

## Project Overview

React Native CLI (Android) + TypeScript To-Do app with user authentication, backed by a NestJS + MongoDB API. Assignment submission for Modulus Seventeen.

**Design reference**: Clean minimal mobile UI (see `design.png`) — light/dark mode, stat summary cards, task list grouped by Today/Upcoming/Completed, colored priority dots, circular FAB.

---

## Repository Layout

```
TodoApp/                          # React Native app root
├── src/
│   ├── components/
│   │   ├── ui/                   # react-native-reusables primitives (shadcn port)
│   │   ├── TaskCard.tsx
│   │   ├── StatCard.tsx
│   │   ├── TaskSection.tsx
│   │   └── AddTaskSheet.tsx
│   ├── screens/
│   │   ├── SplashScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   └── HomeScreen.tsx
│   ├── store/
│   │   ├── authStore.ts          # Zustand: user session + JWT
│   │   ├── taskStore.ts          # Zustand: tasks CRUD + derived selectors
│   │   └── uiStore.ts            # Zustand: light/dark theme
│   ├── services/
│   │   ├── api.ts                # Axios instance + JWT interceptor
│   │   ├── authService.ts
│   │   └── taskService.ts
│   ├── navigation/
│   │   ├── AppNavigator.tsx      # Root: switches Auth ↔ Main stack
│   │   └── RootNavigator.tsx
│   ├── types/
│   │   └── index.ts              # Task, User, Priority, Status interfaces
│   └── utils/
│       ├── dateUtils.ts          # isToday, isUpcoming, formatDeadline
│       └── priorityUtils.ts      # priority → dot color mapping
│
└── backend/                      # NestJS API
    └── src/
        ├── auth/                 # register, login, JWT strategy + guard
        ├── users/                # User schema + service
        ├── tasks/                # Task schema, controller, service, DTOs
        ├── common/               # Global exception filter, decorators
        ├── app.module.ts
        └── main.ts
```

---

## Tech Stack

### Frontend
| Concern | Library |
|---|---|
| Framework | React Native CLI + TypeScript |
| State management | **Zustand** (with `persist` middleware via AsyncStorage) |
| UI components | **react-native-reusables** (shadcn/ui port for RN) |
| Styling | **NativeWind** (Tailwind CSS for React Native) |
| Navigation | React Navigation v6 — Stack navigator |
| HTTP | Axios |
| Token storage | AsyncStorage |
| Date handling | date-fns |

> **Note on shadcn**: shadcn/ui is web-only. `react-native-reusables` is the official community port — same component API, same NativeWind class-based styling, RN-compatible. Always use `react-native-reusables` components, never web shadcn imports.

### Backend
| Concern | Library |
|---|---|
| Framework | NestJS + TypeScript |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken) + bcrypt |
| Validation | class-validator + class-transformer |
| Environment | @nestjs/config + .env |

---

## Data Models

### Task
```ts
interface Task {
  _id: string
  userId: string
  title: string
  description?: string
  deadline: Date             // drives Today / Upcoming grouping
  priority: 'high' | 'medium' | 'low'
  status: 'pending' | 'completed'
  tags?: string[]            // bonus feature
  createdAt: Date
}
```

### User
```ts
interface User {
  _id: string
  email: string
  passwordHash: string
  createdAt: Date
}
```

---

## Zustand Stores

### `authStore.ts`
```ts
// State
user: User | null
accessToken: string | null
isLoading: boolean

// Actions
login(email, password): Promise<void>
register(email, password): Promise<void>
logout(): void
restoreSession(): Promise<void>   // called on app launch from AsyncStorage
```

### `taskStore.ts`
```ts
// State
tasks: Task[]
isLoading: boolean
error: string | null

// Actions
fetchTasks(): Promise<void>
addTask(payload: CreateTaskDTO): Promise<void>
updateTask(id: string, payload: UpdateTaskDTO): Promise<void>
deleteTask(id: string): Promise<void>
toggleComplete(id: string): Promise<void>

// Derived selectors (computed inside store)
todayTasks     → tasks where isToday(deadline) && status === 'pending'
upcomingTasks  → tasks where isFuture(deadline) && !isToday(deadline) && status === 'pending'
completedTasks → tasks where status === 'completed'
activeCounts   → { today: n, upcoming: n, done: n }
```

### `uiStore.ts`
```ts
// State
theme: 'light' | 'dark'

// Actions
toggleTheme(): void   // also persists to AsyncStorage
```

---

## Backend API

Base URL: `http://10.0.2.2:3000` (Android emulator → localhost)

| Method | Endpoint | Auth | Body / Notes |
|---|---|---|---|
| POST | `/auth/register` | No | `{ email, password }` → `{ accessToken, user }` |
| POST | `/auth/login` | No | `{ email, password }` → `{ accessToken, user }` |
| GET | `/tasks` | JWT | Returns all tasks for authenticated user |
| POST | `/tasks` | JWT | `CreateTaskDTO` |
| PATCH | `/tasks/:id` | JWT | `UpdateTaskDTO` (partial) |
| DELETE | `/tasks/:id` | JWT | Scoped to current user |

All protected endpoints use a `JwtAuthGuard`. The guard validates the Bearer token and injects `req.user.userId` — tasks are always filtered by `userId`, never exposed cross-user.

---

## Axios Setup (`services/api.ts`)

- Base URL set to backend address
- Request interceptor: reads `accessToken` from `authStore` and injects `Authorization: Bearer <token>` header
- Response interceptor: on 401, calls `authStore.logout()` and redirects to Login

---

## Navigation Structure

```
AppNavigator
├── AuthStack (shown when accessToken is null)
│   ├── SplashScreen
│   ├── LoginScreen
│   └── RegisterScreen
└── MainStack (shown when accessToken exists)
    └── HomeScreen
        └── AddTaskSheet (bottom sheet overlay, not a screen)
```

`AppNavigator` subscribes to `authStore.accessToken` and switches stacks reactively.

---

## UI / Design Rules

Derived from `design.png`. Follow these strictly.

### Layout (HomeScreen)
1. **Header**: "My Tasks" (bold) left, moon icon right (triggers `toggleTheme`). Subtitle: "N active tasks" in muted color.
2. **Stat row**: 3 equal cards — Today (clock icon), Upcoming (calendar icon), Done (check icon). Each shows icon + label + count.
3. **Task sections**: "Today", "Upcoming", "Completed" — bold section header, then a vertical list of TaskCards.
4. **FAB**: Circular button (black in light mode, white in dark mode), centered horizontally near bottom, `+` icon. Opens `AddTaskSheet`.

### TaskCard
- Circle checkbox on the left (tap → `toggleComplete`)
- Title + deadline date below it
- Priority dot on the right: `high` → red, `medium` → yellow/orange, `low` → blue
- Completed tasks: title has strikethrough, muted colors
- Card has subtle border, rounded corners, white (light) / dark-gray (dark) background

### Colors
```
Priority dots:
  high     → #EF4444 (red-500)
  medium   → #F59E0B (amber-500)
  low      → #3B82F6 (blue-500)

Light mode bg:  #F3F4F6 (gray-100) page, #FFFFFF cards
Dark mode bg:   #000000 page, #1C1C1E cards

Accent (icons): match design — gray-outlined icons, green check for Done stat card
```

### Dark Mode
- Implemented via NativeWind `dark:` variants
- `uiStore.theme` drives the `colorScheme` prop on the NativeWind provider
- Do NOT use React Native's `Appearance` API directly — always read from `uiStore`

---

## Task Grouping Logic (`dateUtils.ts`)

```ts
// isToday: deadline falls within today's calendar date
// isUpcoming: deadline is any future date beyond today
// Overdue pending tasks (deadline < today) are shown in Today section with a visual warning

todayTasks:    status === 'pending' && (isToday(deadline) || isPast(deadline))
upcomingTasks: status === 'pending' && isFuture(deadline) && !isToday(deadline)
completedTasks: status === 'completed'  // shown regardless of deadline
```

---

## Sort Algorithm (Bonus)

Tasks within each section are sorted by:
1. Priority weight: `high` = 3, `medium` = 2, `low` = 1 (descending)
2. Deadline (ascending) as tiebreaker

```ts
tasks.sort((a, b) =>
  priorityWeight[b.priority] - priorityWeight[a.priority] ||
  new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
)
```

---

## AddTaskSheet Fields

| Field | Component | Required |
|---|---|---|
| Title | TextInput | Yes |
| Description | TextInput (multiline) | No |
| Deadline | DateTimePicker | Yes |
| Priority | Segmented control (High / Med / Low) | Yes (default: medium) |
| Tags | TextInput (comma-separated) | No (bonus) |

On save: calls `taskStore.addTask` or `taskStore.updateTask`. Sheet closes on success. Shows inline error on failure.

---

## Environment Variables

### Backend (`backend/.env`)
```
MONGODB_URI=mongodb://localhost:27017/todo
JWT_SECRET=<strong-secret>
JWT_EXPIRES_IN=7d
PORT=3000
```

### Frontend
Use a `src/config.ts` constant file (not `.env` for RN CLI — metro doesn't support it natively without extra setup):
```ts
export const API_BASE_URL = 'http://10.0.2.2:3000'
```

---

## Code Style Rules

- TypeScript strict mode on for both frontend and backend
- No `any` types — define proper interfaces in `src/types/index.ts`
- Comments only where the WHY is non-obvious (guards, sort algorithm, date edge cases)
- Zustand stores: keep actions async, handle loading/error state inside the action
- NestJS: use DTOs with class-validator decorators for all request bodies
- No inline styles in RN components — use NativeWind classes exclusively
- Components that need theme-aware styles read `uiStore.theme`, never `useColorScheme()`

---

## Commands

### Frontend
```bash
# Install deps
npm install

# Run on Android emulator
npx react-native run-android

# TypeScript check
npx tsc --noEmit
```

### Backend
```bash
cd backend

# Install deps
npm install

# Start dev server (watch mode)
npm run start:dev

# Build
npm run build
```

---

## Evaluation Checklist (from SRS)

- [ ] User registration with email + password
- [ ] User login with JWT
- [ ] Add task (title, description, deadline, priority)
- [ ] Mark task as completed
- [ ] Delete task
- [ ] View tasks grouped by status
- [ ] State managed with Zustand
- [ ] Clean project structure
- [ ] Code comments on important sections
- [ ] Bonus: Due dates on tasks
- [ ] Bonus: Sort by priority + deadline
- [ ] Bonus: Task tags/categories
- [ ] Bonus: Dark mode UI
- [ ] Bonus: Visually appealing design (matches design.png)
