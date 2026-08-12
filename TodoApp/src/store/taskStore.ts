import { create } from 'zustand';
import { taskService } from '@/services/taskService';
import { useAuthStore } from './authStore';
import { isToday, isOverdue, isUpcoming } from '@/utils/dateUtils';
import { sortByPriorityAndDeadline } from '@/utils/priorityUtils';
import type { CreateTaskInput, Task, UpdateTaskInput } from '@/types';

interface TaskState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;

  fetchTasks: () => Promise<void>;
  addTask: (input: CreateTaskInput) => Promise<void>;
  updateTask: (id: string, input: UpdateTaskInput) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleComplete: (id: string) => Promise<void>;
  reset: () => void;
}

/** Resolve the current user id or throw — every task op is user-scoped. */
const requireUserId = (): string => {
  const userId = useAuthStore.getState().user?.id;
  if (!userId) throw new Error('Not authenticated.');
  return userId;
};

/**
 * Task store. Owns the raw task list and the CRUD actions; the service layer
 * handles persistence. Grouping/sorting for the UI is done by the selectors
 * below so components stay dumb and the logic is unit-testable.
 */
export const useTaskStore = create<TaskState>()((set, get) => ({
  tasks: [],
  isLoading: false,
  error: null,

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await taskService.list(requireUserId());
      set({ tasks, isLoading: false });
    } catch (e) {
      set({ isLoading: false, error: (e as Error).message });
    }
  },

  addTask: async (input) => {
    const task = await taskService.create(requireUserId(), input);
    set({ tasks: [task, ...get().tasks] });
  },

  updateTask: async (id, input) => {
    const updated = await taskService.update(requireUserId(), id, input);
    set({ tasks: get().tasks.map((t) => (t.id === id ? updated : t)) });
  },

  deleteTask: async (id) => {
    await taskService.remove(requireUserId(), id);
    set({ tasks: get().tasks.filter((t) => t.id !== id) });
  },

  toggleComplete: async (id) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    await get().updateTask(id, { status: nextStatus });
  },

  reset: () => set({ tasks: [], error: null }),
}));

/* ------------------------------------------------------------------ */
/* Derived selectors — pure functions over the task list.             */
/* Use with `useTaskStore(selectTodayTasks)` for reactive slices.     */
/* ------------------------------------------------------------------ */

export const selectTodayTasks = (s: TaskState): Task[] =>
  sortByPriorityAndDeadline(
    s.tasks.filter(
      (t) => t.status === 'pending' && (isToday(t.deadline) || isOverdue(t.deadline)),
    ),
  );

export const selectUpcomingTasks = (s: TaskState): Task[] =>
  sortByPriorityAndDeadline(
    s.tasks.filter((t) => t.status === 'pending' && isUpcoming(t.deadline)),
  );

export const selectCompletedTasks = (s: TaskState): Task[] =>
  s.tasks
    .filter((t) => t.status === 'completed')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

export interface TaskCounts {
  today: number;
  upcoming: number;
  done: number;
  active: number;
}

export const selectCounts = (s: TaskState): TaskCounts => {
  const today = selectTodayTasks(s).length;
  const upcoming = selectUpcomingTasks(s).length;
  const done = s.tasks.filter((t) => t.status === 'completed').length;
  return { today, upcoming, done, active: today + upcoming };
};
