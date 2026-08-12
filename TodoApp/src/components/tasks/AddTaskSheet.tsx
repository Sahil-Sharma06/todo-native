import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { addDays, format } from 'date-fns';
import { Trash2 } from 'lucide-react-native';
import { Button, Input, Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { priorityOrder, priorityLabel, getPriorityColor } from '@/utils/priorityUtils';
import type { CreateTaskInput, Priority, Task } from '@/types';

interface AddTaskSheetProps {
  visible: boolean;
  /** When set, the sheet is in edit mode for this task. */
  task?: Task | null;
  onClose: () => void;
  onSubmit: (input: CreateTaskInput) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

/** Quick date presets — avoids a native date-picker dependency (RN 0.87 safe). */
const datePresets: { label: string; days: number }[] = [
  { label: 'Today', days: 0 },
  { label: 'Tomorrow', days: 1 },
  { label: 'In 3 days', days: 3 },
  { label: 'Next week', days: 7 },
];

const startOfToday = () => {
  const d = new Date();
  d.setHours(9, 0, 0, 0); // default reminders to 9:00 AM
  return d;
};

/**
 * Bottom-sheet modal for creating or editing a task. Handles title, description,
 * deadline (via presets), priority, and comma-separated tags.
 */
export const AddTaskSheet: React.FC<AddTaskSheetProps> = ({
  visible,
  task,
  onClose,
  onSubmit,
  onDelete,
}) => {
  const isEdit = Boolean(task);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState<Date>(startOfToday());
  const [priority, setPriority] = useState<Priority>('medium');
  const [tags, setTags] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Sync form state whenever the sheet opens (fresh create vs. prefilled edit).
  useEffect(() => {
    if (!visible) return;
    if (task) {
      setTitle(task.title);
      setDescription(task.description ?? '');
      setDeadline(new Date(task.deadline));
      setPriority(task.priority);
      setTags((task.tags ?? []).join(', '));
    } else {
      setTitle('');
      setDescription('');
      setDeadline(startOfToday());
      setPriority('medium');
      setTags('');
    }
    setError(null);
  }, [visible, task]);

  const selectPreset = (days: number) => {
    const base = startOfToday();
    setDeadline(addDays(base, days));
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('Title is required.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        deadline: deadline.toISOString(),
        priority,
        tags: tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!task || !onDelete) return;
    setSubmitting(true);
    try {
      await onDelete(task.id);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      {/* Dim backdrop — tap to dismiss. */}
      <Pressable className="flex-1 bg-black/50" onPress={onClose} />

      <View className="absolute bottom-0 left-0 right-0 rounded-t-3xl bg-white p-6 dark:bg-neutral-900">
        <View className="mb-4 flex-row items-center justify-between">
          <Text variant="heading">{isEdit ? 'Edit Task' : 'New Task'}</Text>
          {isEdit && onDelete ? (
            <Pressable onPress={handleDelete} hitSlop={8}>
              <Trash2 size={20} color="#EF4444" />
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="gap-4">
            <Input
              label="Title"
              placeholder="What needs to be done?"
              value={title}
              onChangeText={setTitle}
              autoFocus={!isEdit}
              error={error ?? undefined}
            />

            <View className="gap-1.5">
              <Text variant="label">Description</Text>
              <TextInput
                placeholder="Add details (optional)"
                placeholderTextColor="#9CA3AF"
                value={description}
                onChangeText={setDescription}
                multiline
                className="min-h-[72px] rounded-xl border border-neutral-200 bg-white px-4 py-3 text-base text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                textAlignVertical="top"
              />
            </View>

            {/* Deadline */}
            <View className="gap-2">
              <Text variant="label">Deadline · {format(deadline, 'EEE, MMM d')}</Text>
              <View className="flex-row flex-wrap gap-2">
                {datePresets.map((preset) => {
                  const presetDate = addDays(startOfToday(), preset.days);
                  const selected =
                    format(presetDate, 'yyyy-MM-dd') === format(deadline, 'yyyy-MM-dd');
                  return (
                    <Pressable
                      key={preset.label}
                      onPress={() => selectPreset(preset.days)}
                      className={cn(
                        'rounded-full border px-4 py-2',
                        selected
                          ? 'border-neutral-900 bg-neutral-900 dark:border-white dark:bg-white'
                          : 'border-neutral-200 dark:border-neutral-700',
                      )}
                    >
                      <Text
                        className={cn(
                          'text-sm',
                          selected
                            ? 'text-white dark:text-neutral-900'
                            : 'text-neutral-700 dark:text-neutral-300',
                        )}
                      >
                        {preset.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Priority */}
            <View className="gap-2">
              <Text variant="label">Priority</Text>
              <View className="flex-row gap-2">
                {priorityOrder.map((p) => {
                  const selected = priority === p;
                  return (
                    <Pressable
                      key={p}
                      onPress={() => setPriority(p)}
                      className={cn(
                        'flex-1 flex-row items-center justify-center gap-2 rounded-xl border py-3',
                        selected
                          ? 'border-neutral-900 dark:border-white'
                          : 'border-neutral-200 dark:border-neutral-700',
                      )}
                    >
                      <View
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: getPriorityColor(p),
                        }}
                      />
                      <Text className="text-sm text-neutral-800 dark:text-neutral-200">
                        {priorityLabel[p]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Input
              label="Tags"
              placeholder="work, personal (comma-separated)"
              value={tags}
              onChangeText={setTags}
              autoCapitalize="none"
            />

            <Button
              label={isEdit ? 'Save Changes' : 'Add Task'}
              onPress={handleSubmit}
              loading={submitting}
              className="mt-2"
            />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};
