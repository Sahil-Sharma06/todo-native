import type { Priority, Task } from '@/types';
import { priorityColors } from '@/theme/colors';

/** Numeric weight so higher priority sorts first. */
const priorityWeight: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export const getPriorityColor = (priority: Priority): string => priorityColors[priority];

export const priorityLabel: Record<Priority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const priorityOrder: Priority[] = ['high', 'medium', 'low'];

/**
 * Sort tasks by a priority + deadline mix (SRS bonus):
 *   1. Higher priority first.
 *   2. Nearer deadline breaks ties.
 * Returns a new array; does not mutate the input.
 */
export const sortByPriorityAndDeadline = (tasks: Task[]): Task[] =>
  [...tasks].sort(
    (a, b) =>
      priorityWeight[b.priority] - priorityWeight[a.priority] ||
      new Date(a.deadline).getTime() - new Date(b.deadline).getTime(),
  );
