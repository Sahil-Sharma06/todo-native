import { storage, StorageKeys } from './storage';
import type { AuthCredentials, AuthResult, User } from '@/types';

/**
 * Auth service — LOCAL implementation.
 *
 * This is intentionally isolated behind a small interface so it can be swapped
 * for a real HTTP client (NestJS backend) later without touching the store or
 * UI. Credentials are stored locally for the assignment's offline mode.
 *
 * NOTE: passwords are stored with a lightweight obfuscation only. This is NOT
 * secure and must be replaced by server-side bcrypt hashing when the backend
 * is introduced. Documented deliberately.
 */

interface StoredUser extends User {
  password: string;
}

const uid = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// Lightweight one-way hash (djb2). Dependency-free placeholder ONLY — replace
// with server-side bcrypt when the backend is introduced.
const encode = (value: string): string => {
  let hash = 5381;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 33) ^ value.charCodeAt(i);
  }
  // >>> 0 forces an unsigned 32-bit int before stringifying.
  return (hash >>> 0).toString(16);
};

const delay = (ms = 400): Promise<void> =>
  new Promise(res => setTimeout(() => res(), ms));

export interface AuthService {
  register(creds: AuthCredentials): Promise<AuthResult>;
  login(creds: AuthCredentials): Promise<AuthResult>;
}

export const authService: AuthService = {
  async register({ email, password }: AuthCredentials): Promise<AuthResult> {
    await delay();
    const key = StorageKeys.users(email);
    const existing = await storage.get<StoredUser>(key);
    if (existing) {
      throw new Error('An account with this email already exists.');
    }

    const user: StoredUser = {
      id: uid(),
      email: email.toLowerCase(),
      createdAt: new Date().toISOString(),
      password: encode(password),
    };
    await storage.set(key, user);

    const { password: _pw, ...publicUser } = user;
    return { user: publicUser, accessToken: `local.${user.id}` };
  },

  async login({ email, password }: AuthCredentials): Promise<AuthResult> {
    await delay();
    const stored = await storage.get<StoredUser>(StorageKeys.users(email));
    if (!stored || stored.password !== encode(password)) {
      throw new Error('Invalid email or password.');
    }

    const { password: _pw, ...publicUser } = stored;
    return { user: publicUser, accessToken: `local.${stored.id}` };
  },
};
