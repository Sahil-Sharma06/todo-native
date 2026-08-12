import {
  format,
  isToday as isTodayFn,
  isPast,
  isFuture,
  startOfDay,
  parseISO,
} from 'date-fns';

/** Safely coerce an ISO string or Date into a Date. */
const toDate = (value: string | Date): Date =>
  typeof value === 'string' ? parseISO(value) : value;

export const isToday = (value: string | Date): boolean => isTodayFn(toDate(value));

/** Overdue = deadline strictly before the start of today. */
export const isOverdue = (value: string | Date): boolean => {
  const d = toDate(value);
  return isPast(d) && !isTodayFn(d);
};

/** Upcoming = any future day beyond today. */
export const isUpcoming = (value: string | Date): boolean => {
  const d = toDate(value);
  return isFuture(startOfDay(d)) && !isTodayFn(d);
};

/**
 * Human label for a task's deadline, matching the design:
 * today -> "Today", otherwise "Oct 11" style.
 */
export const formatDeadline = (value: string | Date): string => {
  const d = toDate(value);
  if (isTodayFn(d)) return 'Today';
  return format(d, 'MMM d');
};

export const formatDeadlineWithTime = (value: string | Date): string => {
  const d = toDate(value);
  return format(d, "MMM d, h:mm a");
};
