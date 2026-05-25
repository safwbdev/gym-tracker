import { create } from 'zustand';
import type { WorkoutSession, SessionExercise, WorkoutSet } from '../types';
import { sessionRepo } from '../db';
import { storageService, STORAGE_KEYS } from '../services/storageService';
import { generateId, isoNow, calcVolume } from '../lib/utils';

interface WorkoutState {
  sessions: WorkoutSession[];
  activeSession: WorkoutSession | null;
  isLoading: boolean;

  // Hydration
  hydrate: (userId: string) => Promise<void>;

  // Session management
  startSession: (userId: string, name: string, templateId?: string) => Promise<WorkoutSession>;
  resumeSession: (sessionId: string) => Promise<void>;
  saveSession: (session: WorkoutSession) => Promise<void>;
  completeSession: () => Promise<void>;
  cancelSession: () => Promise<void>;

  // Exercise management within active session
  addExercise: (exerciseId: string) => void;
  removeExercise: (sessionExerciseId: string) => void;
  reorderExercises: (from: number, to: number) => void;

  // Set management
  addSet: (sessionExerciseId: string) => void;
  updateSet: (sessionExerciseId: string, setId: string, updates: Partial<WorkoutSet>) => void;
  removeSet: (sessionExerciseId: string, setId: string) => void;

  // Notes
  updateSessionNotes: (notes: string) => void;
  updateExerciseNotes: (sessionExerciseId: string, notes: string) => void;
}

function autoSave(session: WorkoutSession) {
  sessionRepo.save(session).catch(console.error);
  storageService.set(STORAGE_KEYS.ACTIVE_SESSION, session.id);
}

function buildDefaultSet(exerciseId: string, sessionId: string, setNumber: number): WorkoutSet {
  return {
    id: generateId(),
    exerciseId,
    sessionId,
    setNumber,
    reps: 0,
    weight: 0,
    weightUnit: 'kg',
    isWarmup: false,
    createdAt: isoNow(),
    updatedAt: isoNow(),
    version: 1,
  };
}

function recalcVolume(session: WorkoutSession): number {
  return session.exercises.reduce((total, ex) => {
    return total + calcVolume(ex.sets.filter((s) => s.completedAt));
  }, 0);
}

export const useWorkoutStore = create<WorkoutState>()((set, get) => ({
  sessions: [],
  activeSession: null,
  isLoading: false,

  hydrate: async (userId) => {
    set({ isLoading: true });
    try {
      const sessions = await sessionRepo.getByUser(userId);
      const sorted = sessions.sort((a, b) => b.startedAt.localeCompare(a.startedAt));

      const activeId = storageService.get<string>(STORAGE_KEYS.ACTIVE_SESSION);
      const active = activeId ? sorted.find((s) => s.id === activeId && s.status === 'active') ?? null : null;

      set({ sessions: sorted, activeSession: active, isLoading: false });
    } catch (e) {
      console.error('[WorkoutStore] hydrate error', e);
      set({ isLoading: false });
    }
  },

  startSession: async (userId, name, templateId) => {
    const newSession: WorkoutSession = {
      id: generateId(),
      userId,
      templateId,
      name,
      status: 'active',
      startedAt: isoNow(),
      durationSeconds: 0,
      exercises: [],
      totalVolume: 0,
      totalSets: 0,
      createdAt: isoNow(),
      updatedAt: isoNow(),
      version: 1,
    };
    await sessionRepo.save(newSession);
    storageService.set(STORAGE_KEYS.ACTIVE_SESSION, newSession.id);
    set((s) => ({ activeSession: newSession, sessions: [newSession, ...s.sessions] }));
    return newSession;
  },

  resumeSession: async (sessionId) => {
    const session = await sessionRepo.getById(sessionId);
    if (session) {
      set({ activeSession: session });
      storageService.set(STORAGE_KEYS.ACTIVE_SESSION, sessionId);
    }
  },

  saveSession: async (session) => {
    const updated = { ...session, updatedAt: isoNow() };
    await sessionRepo.save(updated);
    set((s) => ({
      activeSession: s.activeSession?.id === updated.id ? updated : s.activeSession,
      sessions: s.sessions.map((ss) => (ss.id === updated.id ? updated : ss)),
    }));
  },

  completeSession: async () => {
    const { activeSession } = get();
    if (!activeSession) return;
    const completed: WorkoutSession = {
      ...activeSession,
      status: 'completed',
      endedAt: isoNow(),
      totalVolume: recalcVolume(activeSession),
      totalSets: activeSession.exercises.reduce((t, ex) => t + ex.sets.filter((s) => s.completedAt).length, 0),
      updatedAt: isoNow(),
    };
    await sessionRepo.save(completed);
    storageService.delete(STORAGE_KEYS.ACTIVE_SESSION);
    set((s) => ({
      activeSession: null,
      sessions: s.sessions.map((ss) => (ss.id === completed.id ? completed : ss)),
    }));
  },

  cancelSession: async () => {
    const { activeSession } = get();
    if (!activeSession) return;
    const cancelled = { ...activeSession, status: 'cancelled' as const, updatedAt: isoNow() };
    await sessionRepo.save(cancelled);
    storageService.delete(STORAGE_KEYS.ACTIVE_SESSION);
    set((s) => ({
      activeSession: null,
      sessions: s.sessions.map((ss) => (ss.id === cancelled.id ? cancelled : ss)),
    }));
  },

  addExercise: (exerciseId) => {
    set((s) => {
      if (!s.activeSession) return s;
      const newEx: SessionExercise = {
        id: generateId(),
        exerciseId,
        order: s.activeSession.exercises.length,
        sets: [buildDefaultSet(exerciseId, s.activeSession.id, 1)],
        restSeconds: 90,
      };
      const updated = {
        ...s.activeSession,
        exercises: [...s.activeSession.exercises, newEx],
        updatedAt: isoNow(),
      };
      autoSave(updated);
      return { activeSession: updated, sessions: s.sessions.map((ss) => (ss.id === updated.id ? updated : ss)) };
    });
  },

  removeExercise: (sessionExerciseId) => {
    set((s) => {
      if (!s.activeSession) return s;
      const updated = {
        ...s.activeSession,
        exercises: s.activeSession.exercises.filter((ex) => ex.id !== sessionExerciseId),
        updatedAt: isoNow(),
      };
      autoSave(updated);
      return { activeSession: updated, sessions: s.sessions.map((ss) => (ss.id === updated.id ? updated : ss)) };
    });
  },

  reorderExercises: (from, to) => {
    set((s) => {
      if (!s.activeSession) return s;
      const exs = [...s.activeSession.exercises];
      const [moved] = exs.splice(from, 1);
      exs.splice(to, 0, moved);
      const reordered = exs.map((ex, i) => ({ ...ex, order: i }));
      const updated = { ...s.activeSession, exercises: reordered, updatedAt: isoNow() };
      autoSave(updated);
      return { activeSession: updated, sessions: s.sessions.map((ss) => (ss.id === updated.id ? updated : ss)) };
    });
  },

  addSet: (sessionExerciseId) => {
    set((s) => {
      if (!s.activeSession) return s;
      const updated = {
        ...s.activeSession,
        exercises: s.activeSession.exercises.map((ex) => {
          if (ex.id !== sessionExerciseId) return ex;
          const lastSet = ex.sets[ex.sets.length - 1];
          const newSet = buildDefaultSet(ex.exerciseId, s.activeSession!.id, ex.sets.length + 1);
          // Pre-fill from last set
          if (lastSet) {
            newSet.reps = lastSet.reps;
            newSet.weight = lastSet.weight;
          }
          return { ...ex, sets: [...ex.sets, newSet] };
        }),
        updatedAt: isoNow(),
      };
      autoSave(updated);
      return { activeSession: updated, sessions: s.sessions.map((ss) => (ss.id === updated.id ? updated : ss)) };
    });
  },

  updateSet: (sessionExerciseId, setId, updates) => {
    set((s) => {
      if (!s.activeSession) return s;
      const updated = {
        ...s.activeSession,
        exercises: s.activeSession.exercises.map((ex) => {
          if (ex.id !== sessionExerciseId) return ex;
          return {
            ...ex,
            sets: ex.sets.map((ws) => ws.id === setId ? { ...ws, ...updates, updatedAt: isoNow() } : ws),
          };
        }),
        updatedAt: isoNow(),
      };
      autoSave(updated);
      return { activeSession: updated, sessions: s.sessions.map((ss) => (ss.id === updated.id ? updated : ss)) };
    });
  },

  removeSet: (sessionExerciseId, setId) => {
    set((s) => {
      if (!s.activeSession) return s;
      const updated = {
        ...s.activeSession,
        exercises: s.activeSession.exercises.map((ex) => {
          if (ex.id !== sessionExerciseId) return ex;
          return { ...ex, sets: ex.sets.filter((ws) => ws.id !== setId) };
        }),
        updatedAt: isoNow(),
      };
      autoSave(updated);
      return { activeSession: updated, sessions: s.sessions.map((ss) => (ss.id === updated.id ? updated : ss)) };
    });
  },

  updateSessionNotes: (notes) => {
    set((s) => {
      if (!s.activeSession) return s;
      const updated = { ...s.activeSession, notes, updatedAt: isoNow() };
      autoSave(updated);
      return { activeSession: updated, sessions: s.sessions.map((ss) => (ss.id === updated.id ? updated : ss)) };
    });
  },

  updateExerciseNotes: (sessionExerciseId, notes) => {
    set((s) => {
      if (!s.activeSession) return s;
      const updated = {
        ...s.activeSession,
        exercises: s.activeSession.exercises.map((ex) =>
          ex.id === sessionExerciseId ? { ...ex, notes } : ex
        ),
        updatedAt: isoNow(),
      };
      autoSave(updated);
      return { activeSession: updated, sessions: s.sessions.map((ss) => (ss.id === updated.id ? updated : ss)) };
    });
  },
}));
