import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Thin typed wrapper over AsyncStorage so the rest of the app never touches
 * raw string keys or JSON parsing directly.
 */
export const storage = {
  async get<T>(key: string): Promise<T | null> {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  },
  async set<T>(key: string, value: T): Promise<void> {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },
  async remove(key: string): Promise<void> {
    await AsyncStorage.removeItem(key);
  },
};

export const StorageKeys = {
  AUTH: 'todo.auth',
  UI: 'todo.ui',
  users: (email: string) => `todo.users.${email.toLowerCase()}`,
  tasks: (userId: string) => `todo.tasks.${userId}`,
} as const;
