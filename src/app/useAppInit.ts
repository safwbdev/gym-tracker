import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';
import { useWorkoutStore } from '../store/workoutStore';
import { useExerciseStore } from '../store/exerciseStore';
import { useGoalStore } from '../store/goalStore';
import { useProgramStore } from '../store/programStore';
import { runMigrations } from '../services/storageService';
import { ensureDemoAccount } from '../features/auth/authService';

export function useAppInit() {
  const [isReady, setIsReady] = useState(false);
  const { currentUser, isAuthenticated, restoreSession: doRestoreSession } = useAuthStore();
  const hydrateWorkouts = useWorkoutStore((s) => s.hydrate);
  const hydrateExercises = useExerciseStore((s) => s.hydrate);
  const hydrateGoals = useGoalStore((s) => s.hydrate);
  const hydratePrograms = useProgramStore((s) => s.hydrate);

  // Callable by login actions to force-hydrate immediately (no effect delay)
  const hydrateUserData = useCallback(async (userId: string) => {
    hydrateGoals(userId);    // synchronous localStorage read
    hydratePrograms(userId); // synchronous localStorage read
    await hydrateWorkouts(userId); // async IndexedDB read
  }, [hydrateGoals, hydratePrograms, hydrateWorkouts]);

  // Boot: migrations, demo account, session restore, shared library
  useEffect(() => {
    async function boot() {
      runMigrations();
      ensureDemoAccount();
      doRestoreSession();
      await hydrateExercises();
      setIsReady(true);
    }
    boot();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-hydrate when authenticated user changes (session restore / login)
  useEffect(() => {
    if (!isAuthenticated || !currentUser) return;
    hydrateUserData(currentUser.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, currentUser?.id]);

  return { isReady, hydrateUserData };
}
