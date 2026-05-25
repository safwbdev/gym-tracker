import { create } from 'zustand';
import type { WorkoutTemplate, Program, TemplateExercise, ProgramDay } from '../types';
import { storageService, STORAGE_KEYS } from '../services/storageService';
import { generateId, isoNow } from '../lib/utils';

interface ProgramState {
  templates: WorkoutTemplate[];
  programs: Program[];

  // Hydration
  hydrate: (userId: string) => void;

  // Template actions
  createTemplate: (data: Omit<WorkoutTemplate, 'id' | 'createdAt' | 'updatedAt' | 'version'>) => WorkoutTemplate;
  updateTemplate: (id: string, updates: Partial<WorkoutTemplate>) => void;
  deleteTemplate: (id: string) => void;
  duplicateTemplate: (id: string) => WorkoutTemplate;
  addExerciseToTemplate: (templateId: string, exercise: Omit<TemplateExercise, 'id'>) => void;
  removeExerciseFromTemplate: (templateId: string, exerciseId: string) => void;
  updateTemplateExercise: (templateId: string, exerciseId: string, updates: Partial<TemplateExercise>) => void;

  // Program actions
  createProgram: (data: Omit<Program, 'id' | 'createdAt' | 'updatedAt' | 'version'>) => Program;
  updateProgram: (id: string, updates: Partial<Program>) => void;
  deleteProgram: (id: string) => void;
  activateProgram: (id: string) => void;
  assignTemplateToDay: (programId: string, dayId: string, templateId: string | null) => void;
}

function saveTemplates(userId: string, templates: WorkoutTemplate[]) {
  storageService.set(`${STORAGE_KEYS.TEMPLATES}:${userId}`, templates);
}

function savePrograms(userId: string, programs: Program[]) {
  storageService.set(`${STORAGE_KEYS.PROGRAMS}:${userId}`, programs);
}

// BUILT-IN PROGRAM PRESETS

function buildPresetTemplates(userId: string): WorkoutTemplate[] {
  const t = (name: string, exercises: Omit<TemplateExercise, 'id'>[], tags: string[]): WorkoutTemplate => ({
    id: generateId(),
    userId,
    name,
    tags,
    exercises: exercises.map((e) => ({ ...e, id: generateId() })),
    createdAt: isoNow(),
    updatedAt: isoNow(),
    version: 1,
  });

  return [
    t('Push Day (Chest/Shoulders/Triceps)', [
      { exerciseId: 'ex-001', order: 0, targetSets: 4, targetReps: 8, restSeconds: 120, notes: 'Main compound lift' },
      { exerciseId: 'ex-002', order: 1, targetSets: 3, targetReps: 10, restSeconds: 90 },
      { exerciseId: 'ex-018', order: 2, targetSets: 3, targetReps: 10, restSeconds: 90 },
      { exerciseId: 'ex-020', order: 3, targetSets: 3, targetReps: 15, restSeconds: 60 },
      { exerciseId: 'ex-030', order: 4, targetSets: 3, targetReps: 12, restSeconds: 60 },
      { exerciseId: 'ex-031', order: 5, targetSets: 3, targetReps: 10, restSeconds: 60 },
    ], ['push', 'ppl', 'chest', 'shoulders', 'triceps']),

    t('Pull Day (Back/Biceps)', [
      { exerciseId: 'ex-009', order: 0, targetSets: 4, targetReps: 5, restSeconds: 180, notes: 'Conventional deadlift' },
      { exerciseId: 'ex-011', order: 1, targetSets: 4, targetReps: 8, restSeconds: 120 },
      { exerciseId: 'ex-010', order: 2, targetSets: 3, targetReps: 10, restSeconds: 90 },
      { exerciseId: 'ex-013', order: 3, targetSets: 3, targetReps: 12, restSeconds: 60 },
      { exerciseId: 'ex-025', order: 4, targetSets: 3, targetReps: 12, restSeconds: 60 },
      { exerciseId: 'ex-027', order: 5, targetSets: 3, targetReps: 15, restSeconds: 60 },
    ], ['pull', 'ppl', 'back', 'biceps']),

    t('Leg Day (Quads/Hamstrings/Glutes)', [
      { exerciseId: 'ex-035', order: 0, targetSets: 4, targetReps: 6, restSeconds: 180, notes: 'Back squat — focus on depth' },
      { exerciseId: 'ex-037', order: 1, targetSets: 3, targetReps: 10, restSeconds: 120 },
      { exerciseId: 'ex-038', order: 2, targetSets: 3, targetReps: 12, restSeconds: 90 },
      { exerciseId: 'ex-041', order: 3, targetSets: 3, targetReps: 10, restSeconds: 90 },
      { exerciseId: 'ex-039', order: 4, targetSets: 3, targetReps: 15, restSeconds: 60 },
      { exerciseId: 'ex-044', order: 5, targetSets: 4, targetReps: 15, restSeconds: 45 },
    ], ['legs', 'ppl', 'quads', 'hamstrings', 'glutes']),

    t('Upper Body', [
      { exerciseId: 'ex-001', order: 0, targetSets: 4, targetReps: 8, restSeconds: 120 },
      { exerciseId: 'ex-010', order: 1, targetSets: 4, targetReps: 8, restSeconds: 120 },
      { exerciseId: 'ex-018', order: 2, targetSets: 3, targetReps: 10, restSeconds: 90 },
      { exerciseId: 'ex-013', order: 3, targetSets: 3, targetReps: 12, restSeconds: 90 },
      { exerciseId: 'ex-025', order: 4, targetSets: 3, targetReps: 12, restSeconds: 60 },
      { exerciseId: 'ex-030', order: 5, targetSets: 3, targetReps: 12, restSeconds: 60 },
    ], ['upper', 'upper-lower', 'chest', 'back']),

    t('Lower Body', [
      { exerciseId: 'ex-035', order: 0, targetSets: 4, targetReps: 6, restSeconds: 180 },
      { exerciseId: 'ex-037', order: 1, targetSets: 3, targetReps: 10, restSeconds: 120 },
      { exerciseId: 'ex-038', order: 2, targetSets: 3, targetReps: 12, restSeconds: 90 },
      { exerciseId: 'ex-043', order: 3, targetSets: 3, targetReps: 12, restSeconds: 90 },
      { exerciseId: 'ex-044', order: 4, targetSets: 4, targetReps: 15, restSeconds: 45 },
    ], ['lower', 'upper-lower', 'legs']),

    t('Full Body', [
      { exerciseId: 'ex-009', order: 0, targetSets: 3, targetReps: 5, restSeconds: 180 },
      { exerciseId: 'ex-001', order: 1, targetSets: 3, targetReps: 8, restSeconds: 120 },
      { exerciseId: 'ex-011', order: 2, targetSets: 3, targetReps: 8, restSeconds: 90 },
      { exerciseId: 'ex-035', order: 3, targetSets: 3, targetReps: 8, restSeconds: 120 },
      { exerciseId: 'ex-025', order: 4, targetSets: 3, targetReps: 12, restSeconds: 60 },
      { exerciseId: 'ex-047', order: 5, targetSets: 3, targetReps: 60, restSeconds: 45, notes: 'Plank — reps = seconds' },
    ], ['full-body', 'beginner']),
  ];
}

function buildPresetPrograms(userId: string, templates: WorkoutTemplate[]): Program[] {
  const findTemplate = (name: string) => templates.find((t) => t.name.startsWith(name));

  const pushId = findTemplate('Push')?.id;
  const pullId = findTemplate('Pull')?.id;
  const legId = findTemplate('Leg')?.id;
  const upperId = findTemplate('Upper')?.id;
  const lowerId = findTemplate('Lower')?.id;
  const fullId = findTemplate('Full')?.id;

  return [
    {
      id: generateId(),
      userId,
      name: 'Push / Pull / Legs (6-day)',
      description: 'Classic PPL split. Run twice per week for maximum frequency.',
      durationWeeks: 8,
      isActive: false,
      days: [
        { id: generateId(), dayOfWeek: 1, templateId: pushId, name: 'Push', isRestDay: false },
        { id: generateId(), dayOfWeek: 2, templateId: pullId, name: 'Pull', isRestDay: false },
        { id: generateId(), dayOfWeek: 3, templateId: legId, name: 'Legs', isRestDay: false },
        { id: generateId(), dayOfWeek: 4, templateId: undefined, name: 'Rest', isRestDay: true },
        { id: generateId(), dayOfWeek: 5, templateId: pushId, name: 'Push', isRestDay: false },
        { id: generateId(), dayOfWeek: 6, templateId: pullId, name: 'Pull', isRestDay: false },
        { id: generateId(), dayOfWeek: 0, templateId: legId, name: 'Legs', isRestDay: false },
      ],
      createdAt: isoNow(),
      updatedAt: isoNow(),
      version: 1,
    },
    {
      id: generateId(),
      userId,
      name: 'Upper / Lower (4-day)',
      description: 'Balanced upper-lower split for intermediate lifters.',
      durationWeeks: 8,
      isActive: false,
      days: [
        { id: generateId(), dayOfWeek: 1, templateId: upperId, name: 'Upper A', isRestDay: false },
        { id: generateId(), dayOfWeek: 2, templateId: lowerId, name: 'Lower A', isRestDay: false },
        { id: generateId(), dayOfWeek: 3, templateId: undefined, name: 'Rest', isRestDay: true },
        { id: generateId(), dayOfWeek: 4, templateId: upperId, name: 'Upper B', isRestDay: false },
        { id: generateId(), dayOfWeek: 5, templateId: lowerId, name: 'Lower B', isRestDay: false },
        { id: generateId(), dayOfWeek: 6, templateId: undefined, name: 'Rest', isRestDay: true },
        { id: generateId(), dayOfWeek: 0, templateId: undefined, name: 'Rest', isRestDay: true },
      ],
      createdAt: isoNow(),
      updatedAt: isoNow(),
      version: 1,
    },
    {
      id: generateId(),
      userId,
      name: 'Full Body (3-day)',
      description: 'Great for beginners. Three full-body sessions per week.',
      durationWeeks: 8,
      isActive: false,
      days: [
        { id: generateId(), dayOfWeek: 1, templateId: fullId, name: 'Full Body A', isRestDay: false },
        { id: generateId(), dayOfWeek: 2, templateId: undefined, name: 'Rest', isRestDay: true },
        { id: generateId(), dayOfWeek: 3, templateId: fullId, name: 'Full Body B', isRestDay: false },
        { id: generateId(), dayOfWeek: 4, templateId: undefined, name: 'Rest', isRestDay: true },
        { id: generateId(), dayOfWeek: 5, templateId: fullId, name: 'Full Body C', isRestDay: false },
        { id: generateId(), dayOfWeek: 6, templateId: undefined, name: 'Rest', isRestDay: true },
        { id: generateId(), dayOfWeek: 0, templateId: undefined, name: 'Rest', isRestDay: true },
      ],
      createdAt: isoNow(),
      updatedAt: isoNow(),
      version: 1,
    },
  ];
}

// STORE

export const useProgramStore = create<ProgramState>()((set, get) => ({
  templates: [],
  programs: [],

  hydrate: (userId) => {
    let templates = storageService.get<WorkoutTemplate[]>(`${STORAGE_KEYS.TEMPLATES}:${userId}`) ?? [];
    let programs = storageService.get<Program[]>(`${STORAGE_KEYS.PROGRAMS}:${userId}`) ?? [];

    // Seed presets for new users
    if (templates.length === 0) {
      templates = buildPresetTemplates(userId);
      saveTemplates(userId, templates);
    }
    if (programs.length === 0) {
      programs = buildPresetPrograms(userId, templates);
      savePrograms(userId, programs);
    }

    set({ templates, programs });
  },

  // Templates

  createTemplate: (data) => {
    const t: WorkoutTemplate = {
      ...data,
      id: generateId(),
      createdAt: isoNow(),
      updatedAt: isoNow(),
      version: 1,
    };
    const templates = [t, ...get().templates];
    saveTemplates(data.userId, templates);
    set({ templates });
    return t;
  },

  updateTemplate: (id, updates) => {
    const templates = get().templates.map((t) =>
      t.id === id ? { ...t, ...updates, updatedAt: isoNow() } : t
    );
    const userId = get().templates.find((t) => t.id === id)?.userId;
    if (userId) saveTemplates(userId, templates);
    set({ templates });
  },

  deleteTemplate: (id) => {
    const userId = get().templates.find((t) => t.id === id)?.userId;
    const templates = get().templates.filter((t) => t.id !== id);
    if (userId) saveTemplates(userId, templates);
    set({ templates });
  },

  duplicateTemplate: (id) => {
    const original = get().templates.find((t) => t.id === id);
    if (!original) throw new Error('Template not found');
    const copy: WorkoutTemplate = {
      ...original,
      id: generateId(),
      name: `${original.name} (Copy)`,
      exercises: original.exercises.map((e) => ({ ...e, id: generateId() })),
      createdAt: isoNow(),
      updatedAt: isoNow(),
    };
    const templates = [copy, ...get().templates];
    saveTemplates(original.userId, templates);
    set({ templates });
    return copy;
  },

  addExerciseToTemplate: (templateId, exercise) => {
    const templates = get().templates.map((t) => {
      if (t.id !== templateId) return t;
      return {
        ...t,
        exercises: [...t.exercises, { ...exercise, id: generateId() }],
        updatedAt: isoNow(),
      };
    });
    const userId = get().templates.find((t) => t.id === templateId)?.userId;
    if (userId) saveTemplates(userId, templates);
    set({ templates });
  },

  removeExerciseFromTemplate: (templateId, exerciseId) => {
    const templates = get().templates.map((t) => {
      if (t.id !== templateId) return t;
      return { ...t, exercises: t.exercises.filter((e) => e.id !== exerciseId), updatedAt: isoNow() };
    });
    const userId = get().templates.find((t) => t.id === templateId)?.userId;
    if (userId) saveTemplates(userId, templates);
    set({ templates });
  },

  updateTemplateExercise: (templateId, exerciseId, updates) => {
    const templates = get().templates.map((t) => {
      if (t.id !== templateId) return t;
      return {
        ...t,
        exercises: t.exercises.map((e) => e.id === exerciseId ? { ...e, ...updates } : e),
        updatedAt: isoNow(),
      };
    });
    const userId = get().templates.find((t) => t.id === templateId)?.userId;
    if (userId) saveTemplates(userId, templates);
    set({ templates });
  },

  // Programs

  createProgram: (data) => {
    const p: Program = {
      ...data,
      id: generateId(),
      createdAt: isoNow(),
      updatedAt: isoNow(),
      version: 1,
    };
    const programs = [p, ...get().programs];
    savePrograms(data.userId, programs);
    set({ programs });
    return p;
  },

  updateProgram: (id, updates) => {
    const programs = get().programs.map((p) =>
      p.id === id ? { ...p, ...updates, updatedAt: isoNow() } : p
    );
    const userId = get().programs.find((p) => p.id === id)?.userId;
    if (userId) savePrograms(userId, programs);
    set({ programs });
  },

  deleteProgram: (id) => {
    const userId = get().programs.find((p) => p.id === id)?.userId;
    const programs = get().programs.filter((p) => p.id !== id);
    if (userId) savePrograms(userId, programs);
    set({ programs });
  },

  activateProgram: (id) => {
    const programs = get().programs.map((p) => ({
      ...p,
      isActive: p.id === id,
      startedAt: p.id === id ? isoNow() : p.startedAt,
      updatedAt: isoNow(),
    }));
    const userId = get().programs.find((p) => p.id === id)?.userId;
    if (userId) savePrograms(userId, programs);
    set({ programs });
  },

  assignTemplateToDay: (programId, dayId, templateId) => {
    const programs = get().programs.map((p) => {
      if (p.id !== programId) return p;
      return {
        ...p,
        days: p.days.map((d) =>
          d.id === dayId
            ? { ...d, templateId: templateId ?? undefined, isRestDay: templateId === null }
            : d
        ),
        updatedAt: isoNow(),
      };
    });
    const userId = get().programs.find((p) => p.id === programId)?.userId;
    if (userId) savePrograms(userId, programs);
    set({ programs });
  },
}));
