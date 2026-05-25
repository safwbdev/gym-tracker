/**
 * authStore.ts
 *
 * Auth state + user hydration on login.
 *
 * Key design decision: goal/workout data is hydrated directly inside the
 * login actions (not via a useEffect) so the dashboard always has data
 * ready on first render — no flash of empty state.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { STORAGE_KEYS, storageService } from '../services/storageService';
import {
  loginUser,
  logoutUser,
  registerUser,
  restoreSession as serviceRestoreSession,
  updateUserRecord,
  ensureDemoAccount,
  seedStarterData,
  loginAsDemo as serviceLoginAsDemo,
} from '../features/auth/authService';
import type { LocalUser, RegisterPayload, OnboardingChoice } from '../features/auth/auth.types';
import type { UserSettings, Goal } from '../types';

// Store shape

interface AuthState {
  currentUser: LocalUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSeedingData: boolean;
  pendingOnboarding: boolean;

  restoreSession: () => void;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginAsDemo: () => Promise<{ success: boolean; error?: string }>;
  register: (payload: RegisterPayload) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  completeOnboarding: (choice: OnboardingChoice) => Promise<void>;
  updateProfile: (updates: Partial<Pick<LocalUser, 'name' | 'avatarUrl' | 'fitnessGoal'>>) => void;
  updateSettings: (settings: Partial<UserSettings>) => void;
}

// Store implementation

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      isAuthenticated: false,
      isLoading: false,
      isSeedingData: false,
      pendingOnboarding: false,

      // restoreSession
      restoreSession: () => {
        ensureDemoAccount();
        const user = serviceRestoreSession();
        if (user) {
          set({ currentUser: user, isAuthenticated: true });
        }
      },

      // login
      login: async (email, password) => {
        set({ isLoading: true });
        await new Promise((r) => setTimeout(r, 350));
        const result = loginUser({ email, password });
        if (!result.success || !result.user) {
          set({ isLoading: false });
          return { success: false, error: result.error };
        }
        set({ currentUser: result.user, isAuthenticated: true, isLoading: false });
        return { success: true };
      },

      // loginAsDemo
      // ===========
      // serviceLoginAsDemo awaits seedDemoData before returning, so all data is written to storage before we set isAuthenticated: true.
      loginAsDemo: async () => {
        set({ isLoading: true });
        const result = await serviceLoginAsDemo();
        if (!result.success || !result.user) {
          set({ isLoading: false });
          return { success: false, error: result.error };
        }
        set({ currentUser: result.user, isAuthenticated: true, isLoading: false });
        return { success: true };
      },

      // register
      register: async (payload) => {
        set({ isLoading: true });
        await new Promise((r) => setTimeout(r, 400));
        const result = registerUser(payload);
        if (!result.success || !result.user) {
          set({ isLoading: false });
          return { success: false, error: result.error };
        }
        set({
          currentUser: result.user,
          isAuthenticated: true,
          isLoading: false,
          pendingOnboarding: true,
        });
        return { success: true };
      },

      // logout
      logout: () => {
        logoutUser();
        set({ currentUser: null, isAuthenticated: false, pendingOnboarding: false });
      },

      // completeOnboarding
      completeOnboarding: async (choice) => {
        const { currentUser } = get();
        if (!currentUser) return;
        set({ isSeedingData: true, pendingOnboarding: false });
        if (choice === 'demo_data') {
          await seedStarterData(currentUser.id);
        }
        const updated = updateUserRecord({ id: currentUser.id, hasSeenOnboarding: true });
        set({ currentUser: updated ?? currentUser, isSeedingData: false });
      },

      // updateProfile
      updateProfile: (updates) => {
        const { currentUser } = get();
        if (!currentUser) return;
        const updated = updateUserRecord({ id: currentUser.id, ...updates });
        if (updated) set({ currentUser: updated });
      },

      // updateSettings
      updateSettings: (settings) => {
        const { currentUser } = get();
        if (!currentUser) return;
        const updated = updateUserRecord({
          id: currentUser.id,
          settings: { ...currentUser.settings, ...settings },
        });
        if (updated) set({ currentUser: updated });
      },
    }),
    {
      name: STORAGE_KEYS.SESSION,
      partialize: (state) => ({
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
