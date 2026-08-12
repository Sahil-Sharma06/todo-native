import React from 'react';
import { Pressable, PressableProps, ActivityIndicator, View } from 'react-native';
import { Text } from './Text';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'default' | 'sm' | 'lg';

const base = 'flex-row items-center justify-center rounded-xl';

const variantClasses: Record<Variant, string> = {
  primary: 'bg-neutral-900 dark:bg-white active:opacity-80',
  secondary:
    'bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 active:opacity-80',
  ghost: 'bg-transparent active:opacity-60',
};

const variantText: Record<Variant, string> = {
  primary: 'text-white dark:text-neutral-900 font-semibold',
  secondary: 'text-neutral-900 dark:text-white font-medium',
  ghost: 'text-neutral-700 dark:text-neutral-300 font-medium',
};

const sizeClasses: Record<Size, string> = {
  default: 'h-12 px-5',
  sm: 'h-9 px-3',
  lg: 'h-14 px-6',
};

export interface ButtonProps extends PressableProps {
  label: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  className?: string;
}

/** Primary action button with loading + disabled states. */
export const Button: React.FC<ButtonProps> = ({
  label,
  variant = 'primary',
  size = 'default',
  loading = false,
  disabled,
  className,
  ...props
}) => {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      className={cn(
        base,
        variantClasses[variant],
        sizeClasses[size],
        isDisabled && 'opacity-50',
        className,
      )}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#fff' : '#888'} />
      ) : (
        <View className="flex-row items-center gap-2">
          <Text className={variantText[variant]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
};
