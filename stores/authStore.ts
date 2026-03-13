import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProfile {
  email: string;
  firstName: string;
  lastName: string;
  avatar: string | null;
  homepageRedirect: string;
}

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  pendingEmail: string | null;
  setPendingEmail: (email: string) => void;
  setUser: (user: UserProfile) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user:            null,
      isAuthenticated: false,
      pendingEmail:    null,

      setPendingEmail: (email) => set({ pendingEmail: email }),

      setUser: (user) => set({ user, isAuthenticated: true, pendingEmail: null }),

      updateProfile: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),

      logout: () => set({ user: null, isAuthenticated: false, pendingEmail: null }),
    }),
    {
      name:    'quiz_auth',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
