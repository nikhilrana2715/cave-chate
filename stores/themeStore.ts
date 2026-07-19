// ============================================================
// MRS Chat — Theme Store (Zustand)
// Global state management for light/dark theme modes
// ============================================================

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ThemeState {
  themeMode: 'dark' | 'light';
  toggleTheme: () => void;
  setThemeMode: (mode: 'dark' | 'light') => void;
  loadSavedTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set) => ({
  themeMode: 'dark', // Default to dark mode

  toggleTheme: async () => {
    set((state) => {
      const nextMode = state.themeMode === 'dark' ? 'light' : 'dark';
      AsyncStorage.setItem('theme_mode', nextMode).catch(() => {});
      return { themeMode: nextMode };
    });
  },

  setThemeMode: async (mode) => {
    await AsyncStorage.setItem('theme_mode', mode).catch(() => {});
    set({ themeMode: mode });
  },

  loadSavedTheme: async () => {
    try {
      const saved = await AsyncStorage.getItem('theme_mode');
      if (saved === 'light' || saved === 'dark') {
        set({ themeMode: saved });
      }
    } catch {}
  },
}));

// Load the saved theme on module load
useThemeStore.getState().loadSavedTheme();
