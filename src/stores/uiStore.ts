import { create } from 'zustand';

type Theme = 'light' | 'dark' | 'system';
type ViewMode = 'grid' | 'list';

interface UIState {
  theme: Theme;
  language: string;
  viewMode: ViewMode;
  setTheme: (theme: Theme) => void;
  setLanguage: (lang: string) => void;
  setViewMode: (mode: ViewMode) => void;
}

export const useUIStore = create<UIState>((set) => ({
  theme: 'system',
  language: 'en',
  viewMode: 'grid',
  setTheme: (theme) => set({ theme }),
  setLanguage: (lang) => set({ language: lang }),
  setViewMode: (mode) => set({ viewMode: mode }),
}));
