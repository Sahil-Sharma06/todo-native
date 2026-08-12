import React from 'react';
import { View } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import { Text } from '@/components/ui';
import { cn } from '@/lib/cn';

interface StatCardProps {
  icon: LucideIcon;
  iconColor?: string;
  label: string;
  count: number;
}

/** One of the three summary cards (Today / Upcoming / Done) in the header row. */
export const StatCard: React.FC<StatCardProps> = ({
  icon: Icon,
  iconColor,
  label,
  count,
}) => (
  <View
    className={cn(
      'flex-1 rounded-2xl border p-4',
      'bg-white dark:bg-neutral-900',
      'border-neutral-200 dark:border-neutral-800',
    )}
  >
    <View className="h-9 w-9 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800">
      <Icon size={18} color={iconColor ?? '#6B7280'} />
    </View>
    <Text className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">{label}</Text>
    <Text className="mt-1 text-2xl font-bold text-neutral-900 dark:text-white">
      {count}
    </Text>
  </View>
);
