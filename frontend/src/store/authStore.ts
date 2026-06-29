import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { loginApi, registerApi, type AuthUser } from '@/api/authApi';
import { getApiErrorMessage } from '@/api/client';

interface AuthStore {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: () => boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,

      isAuthenticated: () => Boolean(get().token),

      login: async (username, password) => {
        const response = await loginApi(username, password);
        set({ token: response.token, user: response.user });
      },

      register: async (username, password) => {
        const response = await registerApi(username, password);
        set({ token: response.token, user: response.user });
      },

      logout: () => set({ token: null, user: null }),
    }),
    {
      name: 'contacts-book-auth',
      partialize: (state) => ({ token: state.token, user: state.user }),
    },
  ),
);

export function getAuthErrorMessage(error: unknown): string {
  return getApiErrorMessage(error);
}
