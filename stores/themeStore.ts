import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { ThemeMode, ThemeColorSet, lightColors, darkColors } from '@/constants/theme';

interface ThemeState {
  mode: ThemeMode;
  colors: ThemeColorSet;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'light' as ThemeMode,
      colors: lightColors,
      toggleTheme: () => {
        const newMode: ThemeMode = get().mode === 'light' ? 'dark' : 'light';
        set({ mode: newMode, colors: newMode === 'light' ? lightColors : darkColors });
      },
    }),
    {
      name: 'quiz_theme_preference',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ mode: state.mode }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.colors = state.mode === 'light' ? lightColors : darkColors;
        }
      },
    }
  )
);
