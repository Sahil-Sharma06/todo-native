import type { Priority, ThemeMode } from '@/types';

/**
 * Raw palette + per-scheme semantic tokens.
 * NativeWind classes handle most styling; these constants are for cases where
 * we need a raw color value in JS (icons, status bar, native components).
 */

export const priorityColors: Record<Priority, string> = {
  high: '#EF4444', // red-500
  medium: '#F59E0B', // amber-500
  low: '#3B82F6', // blue-500
};

export const palette = {
  light: {
    background: '#F3F4F6', // page background (gray-100)
    card: '#FFFFFF',
    cardBorder: '#E5E7EB',
    text: '#111827',
    textMuted: '#6B7280',
    fab: '#000000',
    fabIcon: '#FFFFFF',
    statDone: '#22C55E',
  },
  dark: {
    background: '#000000',
    card: '#1C1C1E',
    cardBorder: '#2C2C2E',
    text: '#FFFFFF',
    textMuted: '#9CA3AF',
    fab: '#FFFFFF',
    fabIcon: '#000000',
    statDone: '#22C55E',
  },
} as const;

export const getPalette = (mode: ThemeMode) => palette[mode];
