import React from 'react';
import { TextInput, TextInputProps, View } from 'react-native';
import { Text } from './Text';
import { cn } from '@/lib/cn';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerClassName?: string;
}

/** Labeled text field with inline error, themed for light/dark. */
export const Input: React.FC<InputProps> = ({
  label,
  error,
  containerClassName,
  className,
  ...props
}) => (
  <View className={cn('gap-1.5', containerClassName)}>
    {label ? <Text variant="label">{label}</Text> : null}
    <TextInput
      placeholderTextColor="#9CA3AF"
      className={cn(
        'h-12 rounded-xl border px-4 text-base',
        'bg-white dark:bg-neutral-900',
        'text-neutral-900 dark:text-white',
        error
          ? 'border-red-500'
          : 'border-neutral-200 dark:border-neutral-700',
        className,
      )}
      {...props}
    />
    {error ? (
      <Text className="text-xs text-red-500">{error}</Text>
    ) : null}
  </View>
);
