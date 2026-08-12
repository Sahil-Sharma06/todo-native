import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Clock, CalendarDays, CheckCircle2, Moon, Sun, Plus, LogOut } from 'lucide-react-native';
import { Text } from '@/components/ui';
import { StatCard } from '@/components/tasks/StatCard';
import { TaskSection } from '@/components/tasks/TaskSection';
import { AddTaskSheet } from '@/components/tasks/AddTaskSheet';
import {
  useTaskStore,
  selectTodayTasks,
  selectUpcomingTasks,
  selectCompletedTasks,
  selectCounts,
} from '@/store/taskStore';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { getPalette } from '@/theme/colors';
import type { CreateTaskInput, Task } from '@/types';

/**
 * Main screen. Mirrors the design reference: header with theme toggle, three
 * summary stat cards, task sections (Today / Upcoming / Completed), and a FAB
 * that opens the create/edit sheet.
 */
export const HomeScreen: React.FC = () => {
  const theme = useUIStore((s) => s.theme);
  const toggleTheme = useUIStore((s) => s.toggleTheme);
  const palette = getPalette(theme);

  const logout = useAuthStore((s) => s.logout);

  const fetchTasks = useTaskStore((s) => s.fetchTasks);
  const addTask = useTaskStore((s) => s.addTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const toggleComplete = useTaskStore((s) => s.toggleComplete);

  const todayTasks = useTaskStore(selectTodayTasks);
  const upcomingTasks = useTaskStore(selectUpcomingTasks);
  const completedTasks = useTaskStore(selectCompletedTasks);
  const counts = useTaskStore(selectCounts);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Load the current user's tasks on mount.
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const openCreate = () => {
    setEditingTask(null);
    setSheetOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setSheetOpen(true);
  };

  const handleSubmit = async (input: CreateTaskInput) => {
    if (editingTask) {
      await updateTask(editingTask.id, input);
    } else {
      await addTask(input);
    }
  };

  const hasNoTasks =
    todayTasks.length === 0 && upcomingTasks.length === 0 && completedTasks.length === 0;

  return (
    <SafeAreaView className="flex-1 bg-neutral-100 dark:bg-black" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 pb-4 pt-2">
        <View>
          <Text variant="title">My Tasks</Text>
          <Text variant="muted" className="mt-0.5">
            {counts.active} active {counts.active === 1 ? 'task' : 'tasks'}
          </Text>
        </View>
        <View className="flex-row gap-2">
          <Pressable
            onPress={toggleTheme}
            className="h-10 w-10 items-center justify-center rounded-full border border-neutral-200 dark:border-neutral-700"
            accessibilityLabel="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun size={18} color={palette.text} />
            ) : (
              <Moon size={18} color={palette.text} />
            )}
          </Pressable>
          <Pressable
            onPress={logout}
            className="h-10 w-10 items-center justify-center rounded-full border border-neutral-200 dark:border-neutral-700"
            accessibilityLabel="Log out"
          >
            <LogOut size={18} color={palette.text} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        className="flex-1 px-6"
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary stat cards */}
        <View className="mb-6 flex-row gap-3">
          <StatCard icon={Clock} label="Today" count={counts.today} />
          <StatCard icon={CalendarDays} iconColor="#3B82F6" label="Upcoming" count={counts.upcoming} />
          <StatCard icon={CheckCircle2} iconColor={palette.statDone} label="Done" count={counts.done} />
        </View>

        {hasNoTasks ? (
          <View className="mt-16 items-center">
            <Text variant="heading" className="text-neutral-400">
              No tasks yet
            </Text>
            <Text variant="muted" className="mt-1">
              Tap the + button to add your first task
            </Text>
          </View>
        ) : (
          <>
            <TaskSection
              title="Today"
              tasks={todayTasks}
              onToggle={toggleComplete}
              onPressTask={openEdit}
            />
            <TaskSection
              title="Upcoming"
              tasks={upcomingTasks}
              onToggle={toggleComplete}
              onPressTask={openEdit}
            />
            <TaskSection
              title="Completed"
              tasks={completedTasks}
              onToggle={toggleComplete}
              onPressTask={openEdit}
            />
          </>
        )}
      </ScrollView>

      {/* Floating action button */}
      <View className="absolute bottom-8 left-0 right-0 items-center">
        <Pressable
          onPress={openCreate}
          style={{ backgroundColor: palette.fab }}
          className="h-14 w-14 items-center justify-center rounded-full shadow-lg"
          accessibilityLabel="Add task"
        >
          <Plus size={26} color={palette.fabIcon} />
        </Pressable>
      </View>

      <AddTaskSheet
        visible={sheetOpen}
        task={editingTask}
        onClose={() => setSheetOpen(false)}
        onSubmit={handleSubmit}
        onDelete={deleteTask}
      />
    </SafeAreaView>
  );
};
