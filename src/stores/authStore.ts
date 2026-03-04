import { create } from 'zustand';
import type { GitHubUser } from '../types';

interface AuthState {
  user: GitHubUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: GitHubUser) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  login: (token, user) => set({ token, user, isAuthenticated: true }),
  logout: () => set({ token: null, user: null, isAuthenticated: false }),
}));
