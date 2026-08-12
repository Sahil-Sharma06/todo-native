/**
 * Shared domain types used across stores, services, and UI.
 * Keeping them centralized avoids drift between the persistence layer and screens.
 */

export type Priority = 'high' | 'medium' | 'low';

export type TaskStatus = 'pending' | 'completed';

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  /** ISO string. Drives Today / Upcoming grouping. */
  deadline: string;
  priority: Priority;
  status: TaskStatus;
  tags?: string[];
  createdAt: string;
}

/** Payload accepted when creating a task (server/store fills the rest). */
export interface CreateTaskInput {
  title: string;
  description?: string;
  deadline: string;
  priority: Priority;
  tags?: string[];
}

/** Partial update — any subset of mutable fields. */
export type UpdateTaskInput = Partial<
  Pick<Task, 'title' | 'description' | 'deadline' | 'priority' | 'status' | 'tags'>
>;

export interface User {
  id: string;
  email: string;
  createdAt: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthResult {
  user: User;
  accessToken: string;
}

export type ThemeMode = 'light' | 'dark';
