import React from 'react';
import { Pressable } from 'react-native';
import { Check } from 'lucide-react-native';
import { cn } from '@/lib/cn';

/** Circular checkbox used on each task row. */
export const Checkbox: React.FC<{
  checked: boolean;
  onToggle: () => void;
}> = ({ checked, onToggle }) => (
  <Pressable
    onPress={onToggle}
    hitSlop={8}
    accessibilityRole="checkbox"
    accessibilityState={{ checked }}
    className={cn(
      'h-6 w-6 items-center justify-center rounded-full border-2',
      checked
        ? 'border-green-500 bg-green-500'
        : 'border-neutral-300 dark:border-neutral-600',
    )}
  >
    {checked ? <Check size={14} color="#fff" strokeWidth={3} /> : null}
  </Pressable>
);
