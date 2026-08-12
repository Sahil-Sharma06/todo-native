import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { TaskCard } from './TaskCard';
import type { Task } from '@/types';

interface TaskSectionProps {
  title: string;
  tasks: Task[];
  onToggle: (id: string) => void;
  onPressTask: (task: Task) => void;
  emptyLabel?: string;
}

/** A titled group of task cards (Today / Upcoming / Completed). */
export const TaskSection: React.FC<TaskSectionProps> = ({
  title,
  tasks,
  onToggle,
  onPressTask,
  emptyLabel,
}) => {
  // Hide empty sections unless an explicit empty label is provided.
  if (tasks.length === 0 && !emptyLabel) return null;

  return (
    <View className="mb-2">
      <Text className="mb-3 text-lg font-bold text-neutral-900 dark:text-white">
        {title}
      </Text>
      {tasks.length === 0 ? (
        <Text className="mb-4 text-sm text-neutral-400 dark:text-neutral-500">
          {emptyLabel}
        </Text>
      ) : (
        tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onToggle={onToggle}
            onPress={onPressTask}
          />
        ))
      )}
    </View>
  );
};
