import { create } from 'zustand';
import type { Exercise, MuscleGroup, Equipment } from '../types';
import { exerciseRepo } from '../db';
import { SEED_EXERCISES } from '../db/seedData';
import { generateId, isoNow } from '../lib/utils';

interface ExerciseState {
  exercises: Exercise[];
  isLoading: boolean;
  searchQuery: string;
  filterMuscle: MuscleGroup | 'all';
  filterEquipment: Equipment | 'all';

  hydrate: () => Promise<void>;
  setSearch: (q: string) => void;
  setFilterMuscle: (m: MuscleGroup | 'all') => void;
  setFilterEquipment: (e: Equipment | 'all') => void;
  toggleFavorite: (id: string) => Promise<void>;
  createExercise: (data: Omit<Exercise, 'id' | 'createdAt' | 'updatedAt' | 'version'>) => Promise<Exercise>;
  updateExercise: (id: string, updates: Partial<Exercise>) => Promise<void>;
  deleteExercise: (id: string) => Promise<void>;
  getById: (id: string) => Exercise | undefined;
  getFiltered: () => Exercise[];
}

export const useExerciseStore = create<ExerciseState>()((set, get) => ({
  exercises: [],
  isLoading: false,
  searchQuery: '',
  filterMuscle: 'all',
  filterEquipment: 'all',

  hydrate: async () => {
    set({ isLoading: true });
    try {
      const count = await exerciseRepo.count();
      if (count === 0) {
        await exerciseRepo.saveMany(SEED_EXERCISES);
      }
      const all = await exerciseRepo.getAll();
      set({ exercises: all, isLoading: false });
    } catch (e) {
      console.error('[ExerciseStore] hydrate error', e);
      // Fallback to seed data in memory
      set({ exercises: SEED_EXERCISES, isLoading: false });
    }
  },

  setSearch: (q) => set({ searchQuery: q }),
  setFilterMuscle: (m) => set({ filterMuscle: m }),
  setFilterEquipment: (e) => set({ filterEquipment: e }),

  toggleFavorite: async (id) => {
    const ex = get().exercises.find((e) => e.id === id);
    if (!ex) return;
    const updated = { ...ex, isFavorite: !ex.isFavorite, updatedAt: isoNow() };
    await exerciseRepo.save(updated);
    set((s) => ({ exercises: s.exercises.map((e) => (e.id === id ? updated : e)) }));
  },

  createExercise: async (data) => {
    const newEx: Exercise = {
      ...data,
      id: generateId(),
      isCustom: true,
      createdAt: isoNow(),
      updatedAt: isoNow(),
      version: 1,
    };
    await exerciseRepo.save(newEx);
    set((s) => ({ exercises: [newEx, ...s.exercises] }));
    return newEx;
  },

  updateExercise: async (id, updates) => {
    const ex = get().exercises.find((e) => e.id === id);
    if (!ex) return;
    const updated = { ...ex, ...updates, updatedAt: isoNow() };
    await exerciseRepo.save(updated);
    set((s) => ({ exercises: s.exercises.map((e) => (e.id === id ? updated : e)) }));
  },

  deleteExercise: async (id) => {
    await exerciseRepo.delete(id);
    set((s) => ({ exercises: s.exercises.filter((e) => e.id !== id) }));
  },

  getById: (id) => get().exercises.find((e) => e.id === id),

  getFiltered: () => {
    const { exercises, searchQuery, filterMuscle, filterEquipment } = get();
    return exercises.filter((ex) => {
      const matchSearch = !searchQuery || ex.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchMuscle = filterMuscle === 'all' || ex.muscleGroups.includes(filterMuscle);
      const matchEquip = filterEquipment === 'all' || ex.equipment === filterEquipment;
      return matchSearch && matchMuscle && matchEquip;
    });
  },
}));
