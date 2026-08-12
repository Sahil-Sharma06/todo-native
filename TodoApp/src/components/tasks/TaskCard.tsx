import React from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { Checkbox } from './Checkbox';
import { PriorityDot } from './PriorityDot';
import { formatDeadline, isOverdue } from '@/utils/dateUtils';
import { cn } from '@/lib/cn';
import type { Task } from '@/types';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onPress: (task: Task) => void;
}

/**
 * A single task row: circular checkbox, title + deadline, priority dot.
 * Completed tasks are muted with a strikethrough title.
 */
export const TaskCard: React.FC<TaskCardProps> = ({ task, onToggle, onPress }) => {
  const completed = task.status === 'completed';
  const overdue = !completed && isOverdue(task.deadline);

  return (
    <Pressable
      onPress={() => onPress(task)}
      className={cn(
        'mb-3 flex-row items-center rounded-2xl border p-4',
        'bg-white dark:bg-neutral-900',
        'border-neutral-200 dark:border-neutral-800',
        'active:opacity-70',
      )}
    >
      <Checkbox checked={completed} onToggle={() => onToggle(task.id)} />

      <View className="ml-3 flex-1">
        <Text
          className={cn(
            'text-base',
            completed
              ? 'text-neutral-400 line-through dark:text-neutral-500'
              : 'text-neutral-900 dark:text-white',
          )}
          numberOfLines={1}
        >
          {task.title}
        </Text>
        <Text
          className={cn(
            'mt-0.5 text-sm',
            overdue ? 'text-red-500' : 'text-neutral-500 dark:text-neutral-400',
          )}
        >
          {overdue ? 'Overdue · ' : ''}
          {formatDeadline(task.deadline)}
        </Text>
      </View>

      <PriorityDot priority={task.priority} />
    </Pressable>
  );
};
