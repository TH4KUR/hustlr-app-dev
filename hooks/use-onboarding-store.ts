import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type UserRole = 'freelancer' | 'client' | null;

interface OnboardingState {
  hasCompletedOnboarding: boolean;
  userRole: UserRole;
  userEmail: string | null;
  userId: string | null;
  completeOnboarding: () => void;
  setUserRole: (role: UserRole) => void;
  setUser: (email: string, role: UserRole, id: string) => void;
  clearUser: () => void;
  resetOnboarding: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      hasCompletedOnboarding: false,
      userRole: null,
      userEmail: null,
      userId: null,
      completeOnboarding: () => set({ hasCompletedOnboarding: true }),
      setUserRole: (role) => set({ userRole: role }),
      setUser: (email, role, id) => 
        set({ userEmail: email, userRole: role, userId: id, hasCompletedOnboarding: true }),
      clearUser: () => 
        set({ userEmail: null, userRole: null, userId: null, hasCompletedOnboarding: false }),
      resetOnboarding: () => 
        set({ hasCompletedOnboarding: false, userRole: null, userEmail: null, userId: null }),
    }),
    {
      name: 'hustlr-onboarding',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
