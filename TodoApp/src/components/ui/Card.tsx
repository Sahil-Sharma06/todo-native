import React from 'react';
import { View, ViewProps } from 'react-native';
import { cn } from '@/lib/cn';

export interface CardProps extends ViewProps {
  className?: string;
}

/** Surface container matching the design's rounded, subtly-bordered cards. */
export const Card: React.FC<CardProps> = ({ className, children, ...props }) => (
  <View
    className={cn(
      'rounded-2xl border p-4',
      'bg-white dark:bg-neutral-900',
      'border-neutral-200 dark:border-neutral-800',
      className,
    )}
    {...props}
  >
    {children}
  </View>
);
