// CORE DATA MODELS

export type ID = string;

export interface BaseEntity {
  id: ID;
  createdAt: string;
  updatedAt: string;
  version: number;
}

// USER
export interface User extends BaseEntity {
  email: string;
  name: string;
  passwordHash: string;
  fitnessGoal?: string;
  isDemo: boolean;
  hasSeenOnboarding: boolean;
  avatarUrl?: string;
  settings: UserSettings;
}

export interface UserSettings {
  theme: 'dark' | 'light' | 'system';
  weightUnit: 'kg' | 'lbs';
  distanceUnit: 'km' | 'miles';
  language: string;
  restTimerEnabled: boolean;
  defaultRestSeconds: number;
  notifications: boolean;
}

// EXERCISE
export type MuscleGroup =
  | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps'
  | 'forearms' | 'core' | 'glutes' | 'quads' | 'hamstrings'
  | 'calves' | 'full_body' | 'cardio' | 'other';

export type Equipment =
  | 'barbell' | 'dumbbell' | 'cable' | 'machine' | 'bodyweight'
  | 'kettlebell' | 'resistance_band' | 'smith_machine' | 'other';

export type ExerciseCategory = 'strength' | 'cardio' | 'flexibility' | 'sports';

export interface Exercise extends BaseEntity {
  name: string;
  muscleGroups: MuscleGroup[];
  equipment: Equipment;
  category: ExerciseCategory;
  instructions?: string;
  imageUrl?: string;
  isCustom: boolean;
  isFavorite: boolean;
  userId?: ID; // null = built-in exercise
}

// WORKOUT
export interface WorkoutSet extends BaseEntity {
  exerciseId: ID;
  sessionId: ID;
  setNumber: number;
  reps: number;
  weight: number;
  weightUnit: 'kg' | 'lbs';
  rpe?: number; // 1–10
  notes?: string;
  isWarmup: boolean;
  completedAt?: string;
}

export interface SessionExercise {
  id: ID;
  exerciseId: ID;
  order: number;
  sets: WorkoutSet[];
  notes?: string;
  restSeconds: number;
}

export type WorkoutSessionStatus = 'active' | 'paused' | 'completed' | 'cancelled';

export interface WorkoutSession extends BaseEntity {
  userId: ID;
  programId?: ID;
  templateId?: ID;
  name: string;
  status: WorkoutSessionStatus;
  startedAt: string;
  endedAt?: string;
  durationSeconds: number;
  exercises: SessionExercise[];
  notes?: string;
  totalVolume: number; // kg × reps
  totalSets: number;
}

// PROGRAM / TEMPLATE

export interface WorkoutTemplate extends BaseEntity {
  userId: ID;
  name: string;
  description?: string;
  exercises: TemplateExercise[];
  estimatedDuration?: number; // minutes
  tags: string[];
}

export interface TemplateExercise {
  id: ID;
  exerciseId: ID;
  order: number;
  targetSets: number;
  targetReps: number;
  targetWeight?: number;
  restSeconds: number;
  notes?: string;
}

export interface Program extends BaseEntity {
  userId: ID;
  name: string;
  description?: string;
  durationWeeks: number;
  days: ProgramDay[];
  isActive: boolean;
  startedAt?: string;
}

export interface ProgramDay {
  id: ID;
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday
  templateId?: ID;
  name: string;
  isRestDay: boolean;
}

// GOALS

export type GoalType = 'weight_loss' | 'weight_gain' | 'strength' | 'consistency' | 'custom';

export interface Goal extends BaseEntity {
  userId: ID;
  type: GoalType;
  title: string;
  description?: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  exerciseId?: ID; // for strength goals
  deadline?: string;
  isCompleted: boolean;
  completedAt?: string;
  milestones: GoalMilestone[];
}

export interface GoalMilestone {
  id: ID;
  value: number;
  label: string;
  achievedAt?: string;
}

// PERSONAL RECORDS

export interface PersonalRecord extends BaseEntity {
  userId: ID;
  exerciseId: ID;
  type: 'max_weight' | '1rm_estimated' | 'max_reps' | 'max_volume';
  value: number;
  unit: string;
  achievedAt: string;
  sessionId: ID;
}

// APP STATE

export interface AppState {
  isHydrated: boolean;
  currentUserId: ID | null;
  activeSessionId: ID | null;
}

// NAVIGATION

export interface NavItem {
  label: string;
  path: string;
  icon: string;
  badge?: number;
}
