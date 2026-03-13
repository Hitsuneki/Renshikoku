import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Question } from '@/data/questions';

function calculateScore(
  questions: Question[],
  answers: Record<number, string | string[]>
): number {
  return questions.reduce((acc, q) => {
    const ans = answers[q.id];
    if (Array.isArray(q.answer)) {
      const correct =
        Array.isArray(ans) &&
        ans.length === (q.answer as string[]).length &&
        (q.answer as string[]).every((a) => (ans as string[]).includes(a));
      return acc + (correct ? 1 : 0);
    }
    return acc + (ans === q.answer ? 1 : 0);
  }, 0);
}

interface QuizState {
  // Session (not persisted)
  questions: Question[];
  currentQuestion: number;
  answers: Record<number, string | string[]>;
  timerSeconds: number;
  timerTotal: number;
  isComplete: boolean;
  isRunning: boolean;
  lastScore: number;
  // Persisted
  highScore: number;
  // Actions
  startQuiz: (questions: Question[], timerSeconds: number) => void;
  answerQuestion: (questionId: number, answer: string | string[]) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  submitQuiz: () => void;
  resetQuiz: () => void;
  tickTimer: () => void;
}

export const useQuizStore = create<QuizState>()(
  persist(
    (set, get) => ({
      questions: [],
      currentQuestion: 0,
      answers: {},
      timerSeconds: 300,
      timerTotal: 300,
      isComplete: false,
      isRunning: false,
      lastScore: 0,
      highScore: 0,

      startQuiz: (questions, timerSeconds) => {
        set({
          questions,
          currentQuestion: 0,
          answers: {},
          timerSeconds,
          timerTotal: timerSeconds,
          isComplete: false,
          isRunning: true,
          lastScore: 0,
        });
      },

      answerQuestion: (questionId, answer) => {
        set((state) => ({
          answers: { ...state.answers, [questionId]: answer },
        }));
      },

      nextQuestion: () => {
        const { currentQuestion, questions } = get();
        if (currentQuestion < questions.length - 1) {
          set({ currentQuestion: currentQuestion + 1 });
        }
      },

      prevQuestion: () => {
        const { currentQuestion } = get();
        if (currentQuestion > 0) {
          set({ currentQuestion: currentQuestion - 1 });
        }
      },

      submitQuiz: () => {
        const { questions, answers, highScore } = get();
        const score = calculateScore(questions, answers);
        const newHighScore = Math.max(score, highScore);
        set({
          isComplete: true,
          isRunning: false,
          lastScore: score,
          highScore: newHighScore,
        });
      },

      resetQuiz: () => {
        set({
          currentQuestion: 0,
          answers: {},
          isComplete: false,
          isRunning: false,
          lastScore: 0,
        });
      },

      tickTimer: () => {
        const { timerSeconds } = get();
        if (timerSeconds <= 1) {
          get().submitQuiz();
        } else {
          set({ timerSeconds: timerSeconds - 1 });
        }
      },
    }),
    {
      name: 'quiz_highscore',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ highScore: state.highScore }),
    }
  )
);
