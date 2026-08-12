import React from 'react';
import { Text as RNText, TextProps as RNTextProps } from 'react-native';
import { cn } from '@/lib/cn';

type Variant = 'default' | 'muted' | 'title' | 'heading' | 'label';

const variantClasses: Record<Variant, string> = {
  default: 'text-base text-neutral-900 dark:text-neutral-100',
  muted: 'text-sm text-neutral-500 dark:text-neutral-400',
  title: 'text-2xl font-bold text-neutral-900 dark:text-white',
  heading: 'text-lg font-semibold text-neutral-900 dark:text-white',
  label: 'text-sm font-medium text-neutral-700 dark:text-neutral-300',
};

export interface TextProps extends RNTextProps {
  variant?: Variant;
  className?: string;
}

/** Themed text primitive — variants cover the type scale used across screens. */
export const Text: React.FC<TextProps> = ({
  variant = 'default',
  className,
  ...props
}) => <RNText className={cn(variantClasses[variant], className)} {...props} />;
