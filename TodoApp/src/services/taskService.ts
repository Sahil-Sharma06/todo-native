import { storage, StorageKeys } from './storage';
import type { CreateTaskInput, Task, UpdateTaskInput } from '@/types';

/**
 * Task service — LOCAL implementation backed by AsyncStorage, scoped per user.
 *
 * Mirrors the shape of a REST client so swapping to the NestJS backend later is
 * a one-file change: replace these bodies with axios calls to /tasks.
 */

const uid = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const readAll = (userId: string): Promise<Task[]> =>
  storage.get<Task[]>(StorageKeys.tasks(userId)).then(t => t ?? []);

const writeAll = (userId: string, tasks: Task[]): Promise<void> =>
  storage.set(StorageKeys.tasks(userId), tasks);

export interface TaskService {
  list(userId: string): Promise<Task[]>;
  create(userId: string, input: CreateTaskInput): Promise<Task>;
  update(userId: string, id: string, input: UpdateTaskInput): Promise<Task>;
  remove(userId: string, id: string): Promise<void>;
}

export const taskService: TaskService = {
  async list(userId: string): Promise<Task[]> {
    return readAll(userId);
  },

  async create(userId: string, input: CreateTaskInput): Promise<Task> {
    const tasks = await readAll(userId);
    const task: Task = {
      id: uid(),
      userId,
      title: input.title.trim(),
      description: input.description?.trim() || undefined,
      deadline: input.deadline,
      priority: input.priority,
      status: 'pending',
      tags: input.tags,
      createdAt: new Date().toISOString(),
    };
    await writeAll(userId, [task, ...tasks]);
    return task;
  },

  async update(userId: string, id: string, input: UpdateTaskInput): Promise<Task> {
    const tasks = await readAll(userId);
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) throw new Error('Task not found.');

    const updated: Task = { ...tasks[index], ...input };
    tasks[index] = updated;
    await writeAll(userId, tasks);
    return updated;
  },

  async remove(userId: string, id: string): Promise<void> {
    const tasks = await readAll(userId);
    await writeAll(
      userId,
      tasks.filter(t => t.id !== id),
    );
  },
};
