import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '@/services/authService';
import type { AuthCredentials, User } from '@/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  error: string | null;
  /** True once the persisted session has been read on launch. */
  hydrated: boolean;

  login: (creds: AuthCredentials) => Promise<void>;
  register: (creds: AuthCredentials) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  setHydrated: () => void;
}

/**
 * Auth store. Holds the current session and delegates credential checks to the
 * (swappable) authService. The token + user are persisted so the app can skip
 * the login screen on relaunch; `hydrated` gates navigation until that read
 * finishes to avoid a flash of the auth stack.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isLoading: false,
      error: null,
      hydrated: false,

      login: async (creds) => {
        set({ isLoading: true, error: null });
        try {
          const { user, accessToken } = await authService.login(creds);
          set({ user, accessToken, isLoading: false });
        } catch (e) {
          set({ isLoading: false, error: (e as Error).message });
          throw e;
        }
      },

      register: async (creds) => {
        set({ isLoading: true, error: null });
        try {
          const { user, accessToken } = await authService.register(creds);
          set({ user, accessToken, isLoading: false });
        } catch (e) {
          set({ isLoading: false, error: (e as Error).message });
          throw e;
        }
      },

      logout: () => set({ user: null, accessToken: null, error: null }),

      clearError: () => set({ error: null }),

      setHydrated: () => set({ hydrated: true }),
    }),
    {
      name: 'todo.auth',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist the session fields, never transient loading/error state.
      partialize: (state) => ({ user: state.user, accessToken: state.accessToken }),
      onRehydrateStorage: () => (state) => {
        // Mark hydration complete so the navigator can render the right stack.
        state?.setHydrated();
      },
    },
  ),
);
