import { create } from 'zustand';

export type ThemeMode = 'dark' | 'light';

interface UiState {
  theme: ThemeMode;
  reduceMotion: boolean;
  sidebarCollapsed: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setReduceMotion: (reduce: boolean) => void;
  toggleReduceMotion: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebarCollapsed: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  theme: 'dark',
  reduceMotion: false,
  sidebarCollapsed: false,
  setTheme: (theme) => set({ theme }),
  toggleTheme: () =>
    set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
  setReduceMotion: (reduceMotion) => set({ reduceMotion }),
  toggleReduceMotion: () =>
    set((state) => ({ reduceMotion: !state.reduceMotion })),
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  toggleSidebarCollapsed: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
}));
