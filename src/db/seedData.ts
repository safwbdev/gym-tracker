import type { Exercise } from '../types';
import { isoNow } from '../lib/utils';

const base = (overrides: Partial<Exercise> & { id: string; name: string }): Exercise => ({
  createdAt: isoNow(),
  updatedAt: isoNow(),
  version: 1,
  muscleGroups: [],
  equipment: 'barbell',
  category: 'strength',
  isCustom: false,
  isFavorite: false,
  ...overrides,
});

export const SEED_EXERCISES: Exercise[] = [
  // CHEST
  base({ id: 'ex-001', name: 'Barbell Bench Press', muscleGroups: ['chest', 'triceps', 'shoulders'], equipment: 'barbell', instructions: 'Lie on bench, grip barbell shoulder-width, lower to chest, press up.' }),
  base({ id: 'ex-002', name: 'Incline Bench Press', muscleGroups: ['chest', 'triceps', 'shoulders'], equipment: 'barbell' }),
  base({ id: 'ex-003', name: 'Dumbbell Bench Press', muscleGroups: ['chest', 'triceps'], equipment: 'dumbbell' }),
  base({ id: 'ex-004', name: 'Incline Dumbbell Press', muscleGroups: ['chest', 'shoulders'], equipment: 'dumbbell' }),
  base({ id: 'ex-005', name: 'Cable Fly', muscleGroups: ['chest'], equipment: 'cable' }),
  base({ id: 'ex-006', name: 'Pec Deck Machine', muscleGroups: ['chest'], equipment: 'machine' }),
  base({ id: 'ex-007', name: 'Push-Up', muscleGroups: ['chest', 'triceps', 'shoulders'], equipment: 'bodyweight', category: 'strength' }),
  base({ id: 'ex-008', name: 'Dips', muscleGroups: ['chest', 'triceps'], equipment: 'bodyweight' }),

  // BACK
  base({ id: 'ex-009', name: 'Deadlift', muscleGroups: ['back', 'glutes', 'hamstrings'], equipment: 'barbell', instructions: 'Hip-hinge movement. Keep back neutral, drive through heels.' }),
  base({ id: 'ex-010', name: 'Barbell Row', muscleGroups: ['back', 'biceps'], equipment: 'barbell' }),
  base({ id: 'ex-011', name: 'Pull-Up', muscleGroups: ['back', 'biceps'], equipment: 'bodyweight' }),
  base({ id: 'ex-012', name: 'Chin-Up', muscleGroups: ['back', 'biceps'], equipment: 'bodyweight' }),
  base({ id: 'ex-013', name: 'Lat Pulldown', muscleGroups: ['back', 'biceps'], equipment: 'cable' }),
  base({ id: 'ex-014', name: 'Seated Cable Row', muscleGroups: ['back', 'biceps'], equipment: 'cable' }),
  base({ id: 'ex-015', name: 'Single-Arm Dumbbell Row', muscleGroups: ['back', 'biceps'], equipment: 'dumbbell' }),
  base({ id: 'ex-016', name: 'T-Bar Row', muscleGroups: ['back'], equipment: 'barbell' }),
  base({ id: 'ex-017', name: 'Face Pull', muscleGroups: ['back', 'shoulders'], equipment: 'cable' }),

  // SHOULDERS
  base({ id: 'ex-018', name: 'Overhead Press', muscleGroups: ['shoulders', 'triceps'], equipment: 'barbell' }),
  base({ id: 'ex-019', name: 'Dumbbell Shoulder Press', muscleGroups: ['shoulders', 'triceps'], equipment: 'dumbbell' }),
  base({ id: 'ex-020', name: 'Lateral Raise', muscleGroups: ['shoulders'], equipment: 'dumbbell' }),
  base({ id: 'ex-021', name: 'Front Raise', muscleGroups: ['shoulders'], equipment: 'dumbbell' }),
  base({ id: 'ex-022', name: 'Rear Delt Fly', muscleGroups: ['shoulders', 'back'], equipment: 'dumbbell' }),
  base({ id: 'ex-023', name: 'Arnold Press', muscleGroups: ['shoulders'], equipment: 'dumbbell' }),
  base({ id: 'ex-024', name: 'Upright Row', muscleGroups: ['shoulders', 'back'], equipment: 'barbell' }),

  // ARMS
  base({ id: 'ex-025', name: 'Barbell Curl', muscleGroups: ['biceps'], equipment: 'barbell' }),
  base({ id: 'ex-026', name: 'Dumbbell Curl', muscleGroups: ['biceps'], equipment: 'dumbbell' }),
  base({ id: 'ex-027', name: 'Hammer Curl', muscleGroups: ['biceps', 'forearms'], equipment: 'dumbbell' }),
  base({ id: 'ex-028', name: 'Preacher Curl', muscleGroups: ['biceps'], equipment: 'machine' }),
  base({ id: 'ex-029', name: 'Cable Curl', muscleGroups: ['biceps'], equipment: 'cable' }),
  base({ id: 'ex-030', name: 'Tricep Pushdown', muscleGroups: ['triceps'], equipment: 'cable' }),
  base({ id: 'ex-031', name: 'Skull Crushers', muscleGroups: ['triceps'], equipment: 'barbell' }),
  base({ id: 'ex-032', name: 'Overhead Tricep Extension', muscleGroups: ['triceps'], equipment: 'dumbbell' }),
  base({ id: 'ex-033', name: 'Close-Grip Bench Press', muscleGroups: ['triceps', 'chest'], equipment: 'barbell' }),
  base({ id: 'ex-034', name: 'Tricep Dips', muscleGroups: ['triceps'], equipment: 'bodyweight' }),

  // LEGS
  base({ id: 'ex-035', name: 'Barbell Back Squat', muscleGroups: ['quads', 'glutes', 'hamstrings'], equipment: 'barbell', instructions: 'Bar on upper traps, squat to parallel, drive up through heels.' }),
  base({ id: 'ex-036', name: 'Front Squat', muscleGroups: ['quads', 'core'], equipment: 'barbell' }),
  base({ id: 'ex-037', name: 'Romanian Deadlift', muscleGroups: ['hamstrings', 'glutes', 'back'], equipment: 'barbell' }),
  base({ id: 'ex-038', name: 'Leg Press', muscleGroups: ['quads', 'glutes'], equipment: 'machine' }),
  base({ id: 'ex-039', name: 'Leg Extension', muscleGroups: ['quads'], equipment: 'machine' }),
  base({ id: 'ex-040', name: 'Leg Curl', muscleGroups: ['hamstrings'], equipment: 'machine' }),
  base({ id: 'ex-041', name: 'Bulgarian Split Squat', muscleGroups: ['quads', 'glutes'], equipment: 'dumbbell' }),
  base({ id: 'ex-042', name: 'Lunge', muscleGroups: ['quads', 'glutes'], equipment: 'bodyweight' }),
  base({ id: 'ex-043', name: 'Hip Thrust', muscleGroups: ['glutes', 'hamstrings'], equipment: 'barbell' }),
  base({ id: 'ex-044', name: 'Calf Raise', muscleGroups: ['calves'], equipment: 'machine' }),
  base({ id: 'ex-045', name: 'Goblet Squat', muscleGroups: ['quads', 'glutes', 'core'], equipment: 'kettlebell' }),
  base({ id: 'ex-046', name: 'Sumo Deadlift', muscleGroups: ['glutes', 'hamstrings', 'back'], equipment: 'barbell' }),

  // CORE
  base({ id: 'ex-047', name: 'Plank', muscleGroups: ['core'], equipment: 'bodyweight' }),
  base({ id: 'ex-048', name: 'Crunch', muscleGroups: ['core'], equipment: 'bodyweight' }),
  base({ id: 'ex-049', name: 'Cable Crunch', muscleGroups: ['core'], equipment: 'cable' }),
  base({ id: 'ex-050', name: 'Hanging Leg Raise', muscleGroups: ['core'], equipment: 'bodyweight' }),
  base({ id: 'ex-051', name: 'Ab Wheel Rollout', muscleGroups: ['core'], equipment: 'other' }),
  base({ id: 'ex-052', name: 'Russian Twist', muscleGroups: ['core'], equipment: 'bodyweight' }),

  // CARDIO
  base({ id: 'ex-053', name: 'Treadmill Run', muscleGroups: ['cardio'], equipment: 'machine', category: 'cardio' }),
  base({ id: 'ex-054', name: 'Stationary Bike', muscleGroups: ['cardio', 'quads'], equipment: 'machine', category: 'cardio' }),
  base({ id: 'ex-055', name: 'Rowing Machine', muscleGroups: ['cardio', 'back'], equipment: 'machine', category: 'cardio' }),
  base({ id: 'ex-056', name: 'Jump Rope', muscleGroups: ['cardio', 'calves'], equipment: 'other', category: 'cardio' }),
];
