import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Question, questions as defaultQuestions } from '@/data/questions';

interface SettingsState {
  questions: Question[];
  timerSeconds: number;
  addQuestion: (q: Omit<Question, 'id'>) => void;
  updateQuestion: (id: number, updates: Partial<Omit<Question, 'id'>>) => void;
  deleteQuestion: (id: number) => void;
  setTimer: (seconds: number) => void;
  resetToDefaults: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      questions: defaultQuestions,
      timerSeconds: 300, // 5 minutes default

      addQuestion: (q) => {
        const qs = get().questions;
        const newId = qs.length > 0 ? Math.max(...qs.map((x) => x.id)) + 1 : 1;
        set({ questions: [...qs, { ...q, id: newId }] });
      },

      updateQuestion: (id, updates) => {
        set({
          questions: get().questions.map((q) =>
            q.id === id ? { ...q, ...updates } : q
          ),
        });
      },

      deleteQuestion: (id) => {
        set({ questions: get().questions.filter((q) => q.id !== id) });
      },

      setTimer: (seconds) => set({ timerSeconds: seconds }),

      resetToDefaults: () =>
        set({ questions: defaultQuestions, timerSeconds: 300 }),
    }),
    {
      name: 'quiz_settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
