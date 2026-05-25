import { create } from 'zustand';
import type { Goal, GoalMilestone } from '../types';
import { storageService, STORAGE_KEYS } from '../services/storageService';
import { generateId, isoNow } from '../lib/utils';

interface GoalState {
  goals: Goal[];
  hydratedForUser: string | null;

  hydrate: (userId: string) => void;
  createGoal: (data: Omit<Goal, 'id' | 'createdAt' | 'updatedAt' | 'version' | 'isCompleted' | 'milestones'>) => Goal;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  updateProgress: (id: string, value: number) => void;
  deleteGoal: (id: string) => void;
}

const goalKey = (userId: string) => `${STORAGE_KEYS.GOALS}:${userId}`;

function readGoals(userId: string): Goal[] {
  return storageService.get<Goal[]>(goalKey(userId)) ?? [];
}

function writeGoals(userId: string, goals: Goal[]): void {
  storageService.set(goalKey(userId), goals);
}

export const useGoalStore = create<GoalState>()((set, get) => ({
  goals: [],
  hydratedForUser: null,

  // Called by useAppInit whenever the authenticated user changes.
  // Reads directly from localStorage — always up to date even after seeding.
  hydrate: (userId) => {
    const goals = readGoals(userId);
    set({ goals, hydratedForUser: userId });
  },

  createGoal: (data) => {
    // If the store hasn't been hydrated yet for this user, load first
    const { hydratedForUser } = get();
    if (hydratedForUser !== data.userId) {
      const existing = readGoals(data.userId);
      set({ goals: existing, hydratedForUser: data.userId });
    }

    const newGoal: Goal = {
      ...data,
      id: generateId(),
      isCompleted: false,
      milestones: generateMilestones(data.targetValue, data.unit),
      createdAt: isoNow(),
      updatedAt: isoNow(),
      version: 1,
    };
    const goals = [...get().goals, newGoal];
    writeGoals(data.userId, goals);
    set({ goals });
    return newGoal;
  },

  updateGoal: (id, updates) => {
    const goals = get().goals.map((g) =>
      g.id === id ? { ...g, ...updates, updatedAt: isoNow() } : g
    );
    const userId = goals.find((g) => g.id === id)?.userId ?? get().goals[0]?.userId;
    if (userId) writeGoals(userId, goals);
    set({ goals });
  },

  updateProgress: (id, value) => {
    const goals = get().goals.map((g) => {
      if (g.id !== id) return g;
      const isCompleted = value >= g.targetValue;
      const milestones = g.milestones.map((m) => ({
        ...m,
        achievedAt: value >= m.value && !m.achievedAt ? isoNow() : m.achievedAt,
      }));
      return {
        ...g, currentValue: value, isCompleted,
        completedAt: isCompleted && !g.completedAt ? isoNow() : g.completedAt,
        milestones, updatedAt: isoNow(),
      };
    });
    const userId = get().goals[0]?.userId;
    if (userId) writeGoals(userId, goals);
    set({ goals });
  },

  deleteGoal: (id) => {
    const userId = get().goals.find((g) => g.id === id)?.userId ?? get().goals[0]?.userId;
    const goals = get().goals.filter((g) => g.id !== id);
    if (userId) writeGoals(userId, goals);
    set({ goals });
  },
}));

function generateMilestones(target: number, unit: string): GoalMilestone[] {
  return [25, 50, 75, 100].map((pct) => ({
    id: generateId(),
    value: Math.round(target * pct / 100),
    label: `${pct}% (${Math.round(target * pct / 100)} ${unit})`,
  }));
}
