import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeMode } from '@/types';

interface UIState {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

/**
 * UI store — owns the theme. The rest of the app reads `theme` from here and
 * never calls React Native's useColorScheme() directly, so the toggle in the
 * header is the single source of truth. Persisted across launches.
 */
export const useUIStore = create<UIState>()(
  persist(
    set => ({
      theme: 'light',
      toggleTheme: () =>
        set(state => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
      setTheme: mode => set({ theme: mode }),
    }),
    {
      name: 'todo.ui',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
