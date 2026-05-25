
import { storageService, STORAGE_KEYS } from '../../services/storageService';
import { generateId, isoNow } from '../../lib/utils';
import { sessionRepo, prRepo } from '../../db';
import type {
  LocalUser, AuthSession, AuthResult, RegisterPayload, LoginPayload,
} from './auth.types';
import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_USER_ID } from './auth.types';
import type { WorkoutSession, Goal, PersonalRecord, WorkoutTemplate, Program, GoalMilestone } from '../../types';

// PASSWORD HASHING
// ================
// Two-pass djb2 + FNV-1a hybrid. NOT cryptographically secure.
// This is a frontend-only local application — no passwords travel to any server.

const HASH_SALT = 'pulsetrack-local-salt-v1';

export function hashPassword(raw: string): string {
  let h1 = 5381;
  let h2 = 0x811c9dc5;
  const str = raw + HASH_SALT;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 = (((h1 << 5) + h1) ^ c) >>> 0;
    h2 = (Math.imul(h2 ^ c, 0x01000193)) >>> 0;
  }
  return `pt_${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

export function comparePassword(raw: string, stored: string): boolean {
  return hashPassword(raw) === stored;
}

// USER STORAGE HELPERS
function getUsers(): LocalUser[] {
  return storageService.get<LocalUser[]>(STORAGE_KEYS.USERS) ?? [];
}
function saveUsers(users: LocalUser[]): void {
  storageService.set(STORAGE_KEYS.USERS, users);
}
function findByEmail(email: string): LocalUser | undefined {
  return getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
}
function findById(id: string): LocalUser | undefined {
  return getUsers().find((u) => u.id === id);
}

// SESSION HELPERS

const SESSION_TTL_DAYS = 30;

function createSession(user: LocalUser): AuthSession {
  const now = new Date();
  const expires = new Date(now);
  expires.setDate(expires.getDate() + SESSION_TTL_DAYS);
  return {
    userId: user.id,
    email: user.email,
    name: user.name,
    createdAt: now.toISOString(),
    expiresAt: expires.toISOString(),
  };
}
function saveSession(session: AuthSession): void {
  storageService.set(STORAGE_KEYS.SESSION, session);
}
function clearSession(): void {
  storageService.delete(STORAGE_KEYS.SESSION);
  storageService.delete(STORAGE_KEYS.ACTIVE_SESSION);
}

// CORE AUTH FUNCTIONS

export function registerUser(payload: RegisterPayload): AuthResult {
  const { name, email, password, fitnessGoal } = payload;
  if (findByEmail(email)) {
    return { success: false, error: 'An account with this email already exists.' };
  }
  const user: LocalUser = {
    id: generateId(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: hashPassword(password),
    createdAt: isoNow(),
    updatedAt: isoNow(),
    version: 1,
    fitnessGoal: fitnessGoal?.trim() || undefined,
    isDemo: false,
    hasSeenOnboarding: false,
    settings: {
      theme: 'dark', weightUnit: 'kg', distanceUnit: 'km', language: 'en',
      restTimerEnabled: true, defaultRestSeconds: 90, notifications: false,
    },
  };
  saveUsers([...getUsers(), user]);
  saveSession(createSession(user));
  return { success: true, user };
}

export function loginUser(payload: LoginPayload): AuthResult {
  const user = findByEmail(payload.email);
  if (!user) return { success: false, error: 'No account found with this email.' };
  if (!comparePassword(payload.password, user.passwordHash)) {
    return { success: false, error: 'Incorrect password.' };
  }
  saveSession(createSession(user));
  return { success: true, user };
}

export function logoutUser(): void { clearSession(); }

export function restoreSession(): LocalUser | null {
  const session = storageService.get<AuthSession>(STORAGE_KEYS.SESSION);
  if (!session) return null;
  if (new Date(session.expiresAt) < new Date()) { clearSession(); return null; }
  const user = findById(session.userId);
  if (!user) { clearSession(); return null; }
  saveSession(createSession(user)); // refresh expiry
  return user;
}

export function getCurrentUser(): LocalUser | null {
  const session = storageService.get<AuthSession>(STORAGE_KEYS.SESSION);
  if (!session) return null;
  return findById(session.userId) ?? null;
}

export function updateUserRecord(updates: Partial<LocalUser> & { id: string }): LocalUser | null {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === updates.id);
  if (idx === -1) return null;
  const updated = { ...users[idx], ...updates, updatedAt: isoNow() };
  users[idx] = updated;
  saveUsers(users);
  return updated;
}

export function markOnboardingSeen(userId: string): void {
  updateUserRecord({ id: userId, hasSeenOnboarding: true });
}

// DEMO ACCOUNT
export function ensureDemoAccount(): LocalUser {
  const existing = findByEmail(DEMO_EMAIL);
  if (existing) return existing;
  const demo: LocalUser = {
    id: DEMO_USER_ID,
    name: 'Demo User',
    email: DEMO_EMAIL,
    passwordHash: hashPassword(DEMO_PASSWORD),
    createdAt: new Date('2024-01-01').toISOString(),
    updatedAt: isoNow(),
    version: 1,
    fitnessGoal: 'Build strength and consistency',
    isDemo: true,
    hasSeenOnboarding: true,
    settings: {
      theme: 'dark', weightUnit: 'kg', distanceUnit: 'km', language: 'en',
      restTimerEnabled: true, defaultRestSeconds: 90, notifications: false,
    },
  };
  saveUsers([...getUsers(), demo]);
  return demo;
}

export async function loginAsDemo(): Promise<AuthResult> {
  const demo = ensureDemoAccount();
  saveSession(createSession(demo));
  // Seed all demo data BEFORE returning — caller can await this
  await seedDemoData(demo.id);
  return { success: true, user: demo };
}

// DEMO DATA SEEDING
function daysAgo(n: number, offsetHours = 10): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(offsetHours, 0, 0, 0);
  return d.toISOString();
}

function makeSet(exerciseId: string, sessionId: string, n: number, weight: number, reps: number) {
  return {
    id: generateId(), exerciseId, sessionId, setNumber: n,
    reps, weight, weightUnit: 'kg' as const,
    isWarmup: false, completedAt: isoNow(),
    createdAt: isoNow(), updatedAt: isoNow(), version: 1,
  };
}

function makeSessionExercise(
  exerciseId: string, sessionId: string, order: number,
  sets: { weight: number; reps: number }[]
) {
  return {
    id: generateId(), exerciseId, order, restSeconds: 90,
    sets: sets.map((s, i) => makeSet(exerciseId, sessionId, i + 1, s.weight, s.reps)),
  };
}

function makeMilestones(target: number, unit: string): GoalMilestone[] {
  return [25, 50, 75, 100].map((pct) => ({
    id: generateId(),
    value: Math.round(target * pct / 100),
    label: `${pct}% — ${Math.round(target * pct / 100)} ${unit}`,
    achievedAt: pct <= 75 ? daysAgo(Math.floor(Math.random() * 30 + 5)) : undefined,
  }));
}

// Exercise IDs from seedData.ts
const EX = {
  benchPress: 'ex-001',
  inclineBench: 'ex-002',
  dbBench: 'ex-003',
  deadlift: 'ex-009',
  barbellRow: 'ex-010',
  pullUp: 'ex-011',
  latPulldown: 'ex-013',
  overheadPress: 'ex-018',
  lateralRaise: 'ex-020',
  squat: 'ex-035',
  rdl: 'ex-037',
  legPress: 'ex-038',
  legExtension: 'ex-039',
  legCurl: 'ex-040',
  hipThrust: 'ex-043',
  calfRaise: 'ex-044',
  barbellCurl: 'ex-025',
  hammerCurl: 'ex-027',
  tricepPushdown: 'ex-030',
  skullCrushers: 'ex-031',
  plank: 'ex-047',
  cableCrunch: 'ex-049',
};

// Base weights (kg) for demo user — will be scaled by progressive overload
const PUSH_DAY = {
  name: 'Push Day',
  exercises: [
    { id: EX.benchPress, sets: [{ w: 80, r: 5 }, { w: 82.5, r: 5 }, { w: 85, r: 4 }, { w: 85, r: 4 }] },
    { id: EX.inclineBench, sets: [{ w: 62.5, r: 10 }, { w: 62.5, r: 9 }, { w: 60, r: 9 }] },
    { id: EX.overheadPress, sets: [{ w: 52.5, r: 8 }, { w: 52.5, r: 8 }, { w: 50, r: 7 }] },
    { id: EX.lateralRaise, sets: [{ w: 12, r: 15 }, { w: 12, r: 14 }, { w: 10, r: 15 }] },
    { id: EX.tricepPushdown, sets: [{ w: 37.5, r: 12 }, { w: 37.5, r: 12 }, { w: 35, r: 11 }] },
    { id: EX.skullCrushers, sets: [{ w: 30, r: 10 }, { w: 30, r: 10 }, { w: 27.5, r: 10 }] },
  ],
};

const PULL_DAY = {
  name: 'Pull Day',
  exercises: [
    { id: EX.deadlift, sets: [{ w: 120, r: 5 }, { w: 127.5, r: 3 }, { w: 135, r: 2 }] },
    { id: EX.barbellRow, sets: [{ w: 77.5, r: 8 }, { w: 77.5, r: 8 }, { w: 75, r: 8 }] },
    { id: EX.pullUp, sets: [{ w: 0, r: 10 }, { w: 0, r: 9 }, { w: 0, r: 8 }] },
    { id: EX.latPulldown, sets: [{ w: 65, r: 12 }, { w: 65, r: 11 }, { w: 62.5, r: 11 }] },
    { id: EX.barbellCurl, sets: [{ w: 32.5, r: 12 }, { w: 32.5, r: 11 }, { w: 30, r: 12 }] },
    { id: EX.hammerCurl, sets: [{ w: 20, r: 12 }, { w: 20, r: 12 }, { w: 20, r: 10 }] },
  ],
};

const LEG_DAY = {
  name: 'Leg Day',
  exercises: [
    { id: EX.squat, sets: [{ w: 100, r: 5 }, { w: 105, r: 5 }, { w: 107.5, r: 4 }, { w: 107.5, r: 4 }] },
    { id: EX.rdl, sets: [{ w: 82.5, r: 8 }, { w: 82.5, r: 8 }, { w: 80, r: 8 }] },
    { id: EX.legPress, sets: [{ w: 145, r: 12 }, { w: 145, r: 12 }, { w: 140, r: 12 }] },
    { id: EX.legExtension, sets: [{ w: 60, r: 15 }, { w: 60, r: 15 }, { w: 57.5, r: 14 }] },
    { id: EX.legCurl, sets: [{ w: 50, r: 12 }, { w: 50, r: 12 }, { w: 47.5, r: 12 }] },
    { id: EX.hipThrust, sets: [{ w: 97.5, r: 12 }, { w: 97.5, r: 12 }, { w: 95, r: 12 }] },
    { id: EX.calfRaise, sets: [{ w: 60, r: 15 }, { w: 60, r: 15 }, { w: 60, r: 15 }, { w: 60, r: 15 }] },
  ],
};

const WORKOUT_CYCLE = [PUSH_DAY, PULL_DAY, LEG_DAY];

export async function seedDemoData(userId: string): Promise<void> {
  const goalsKey = `${STORAGE_KEYS.GOALS}:${userId}`;
  const templatesKey = `${STORAGE_KEYS.TEMPLATES}:${userId}`;
  const programsKey = `${STORAGE_KEYS.PROGRAMS}:${userId}`;

  // 1. SESSIONS + PRs (only if never seeded)
  const existingSessions = await sessionRepo.getByUser(userId);
  if (existingSessions.length === 0) {
    const sessions: WorkoutSession[] = [];
    const workoutDays: number[] = [];
    for (let i = 89; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dow = d.getDay();
      if (dow === 1 || dow === 3 || dow === 5) workoutDays.push(i);
      if (dow === 6 && i % 3 !== 0) workoutDays.push(i);
    }
    let cycleIdx = 0;
    for (const daysAgoVal of workoutDays) {
      const tmpl = WORKOUT_CYCLE[cycleIdx % 3];
      cycleIdx++;
      const pf = 1 + ((90 - daysAgoVal) / 90) * 0.15;
      const sessionId = generateId();
      const startedAt = daysAgo(daysAgoVal, 18 + Math.floor(Math.random() * 4));
      const durationSeconds = 2800 + Math.floor(Math.random() * 1800);
      const exercises = tmpl.exercises.map((ex, order) =>
        makeSessionExercise(ex.id, sessionId, order,
          ex.sets.map((s) => ({ weight: ex.id === EX.pullUp ? 0 : Math.round(s.w * pf * 2) / 2, reps: s.r })))
      );
      const totalVolume = exercises.reduce((t, ex) => t + ex.sets.reduce((st, s) => st + s.weight * s.reps, 0), 0);
      sessions.push({
        id: sessionId, userId, name: tmpl.name, status: 'completed', startedAt,
        endedAt: new Date(new Date(startedAt).getTime() + durationSeconds * 1000).toISOString(),
        durationSeconds, exercises, totalVolume, totalSets: exercises.reduce((t, ex) => t + ex.sets.length, 0),
        createdAt: startedAt, updatedAt: startedAt, version: 1,
      });
    }
    for (const s of sessions) await sessionRepo.save(s);

    const last = sessions[sessions.length - 1];
    const prs: PersonalRecord[] = [
      { id: generateId(), userId, exerciseId: EX.benchPress, type: 'max_weight', value: 92.5, unit: 'kg', achievedAt: daysAgo(4), sessionId: last?.id ?? '', createdAt: daysAgo(4), updatedAt: daysAgo(4), version: 1 },
      { id: generateId(), userId, exerciseId: EX.squat, type: 'max_weight', value: 117.5, unit: 'kg', achievedAt: daysAgo(7), sessionId: last?.id ?? '', createdAt: daysAgo(7), updatedAt: daysAgo(7), version: 1 },
      { id: generateId(), userId, exerciseId: EX.deadlift, type: 'max_weight', value: 147.5, unit: 'kg', achievedAt: daysAgo(3), sessionId: last?.id ?? '', createdAt: daysAgo(3), updatedAt: daysAgo(3), version: 1 },
      { id: generateId(), userId, exerciseId: EX.overheadPress, type: 'max_weight', value: 60, unit: 'kg', achievedAt: daysAgo(11), sessionId: last?.id ?? '', createdAt: daysAgo(11), updatedAt: daysAgo(11), version: 1 },
      { id: generateId(), userId, exerciseId: EX.pullUp, type: 'max_reps', value: 12, unit: 'reps', achievedAt: daysAgo(18), sessionId: last?.id ?? '', createdAt: daysAgo(18), updatedAt: daysAgo(18), version: 1 },
      { id: generateId(), userId, exerciseId: EX.barbellRow, type: 'max_weight', value: 85, unit: 'kg', achievedAt: daysAgo(9), sessionId: last?.id ?? '', createdAt: daysAgo(9), updatedAt: daysAgo(9), version: 1 },
    ];
    for (const pr of prs) await prRepo.save(pr);
  }

  // 2. GOALS (independent idempotency)
  const existingGoals = storageService.get<Goal[]>(goalsKey) ?? [];
  if (existingGoals.length === 0) {
    storageService.set(goalsKey, [
      { id: generateId(), userId, type: 'strength', title: 'Bench Press 100kg', description: 'Hit a 3-plate bench press', targetValue: 100, currentValue: 92.5, unit: 'kg', exerciseId: EX.benchPress, isCompleted: false, milestones: makeMilestones(100, 'kg'), deadline: new Date(Date.now() + 60 * 86400000).toISOString(), createdAt: daysAgo(60), updatedAt: daysAgo(4), version: 1 },
      { id: generateId(), userId, type: 'strength', title: 'Squat 2x Bodyweight', description: 'Squat 130kg for reps', targetValue: 130, currentValue: 117.5, unit: 'kg', exerciseId: EX.squat, isCompleted: false, milestones: makeMilestones(130, 'kg'), deadline: new Date(Date.now() + 90 * 86400000).toISOString(), createdAt: daysAgo(55), updatedAt: daysAgo(7), version: 1 },
      { id: generateId(), userId, type: 'strength', title: 'Deadlift 180kg', description: 'Pull 4 plates', targetValue: 180, currentValue: 147.5, unit: 'kg', exerciseId: EX.deadlift, isCompleted: false, milestones: makeMilestones(180, 'kg'), createdAt: daysAgo(50), updatedAt: daysAgo(3), version: 1 },
      { id: generateId(), userId, type: 'consistency', title: 'Train 3x per week', description: 'Maintain the PPL schedule', targetValue: 3, currentValue: 3, unit: 'sessions/week', isCompleted: false, milestones: makeMilestones(3, 'sessions/wk'), createdAt: daysAgo(89), updatedAt: daysAgo(1), version: 1 },
      { id: generateId(), userId, type: 'weight_loss', title: 'Reach 80kg bodyweight', description: 'Cut to competition weight', targetValue: 80, currentValue: 86, unit: 'kg', isCompleted: false, milestones: makeMilestones(80, 'kg'), deadline: new Date(Date.now() + 120 * 86400000).toISOString(), createdAt: daysAgo(30), updatedAt: daysAgo(2), version: 1 },
    ] as Goal[]);
  }

  // 3. TEMPLATES (independent idempotency)
  const existingTemplates = storageService.get<WorkoutTemplate[]>(templatesKey) ?? [];
  if (existingTemplates.length === 0) {
    const makeTE = (exerciseId: string, order: number, sets: number, reps: number, rest = 90) => ({
      id: generateId(), exerciseId, order, targetSets: sets, targetReps: reps, restSeconds: rest,
    });
    const templates: WorkoutTemplate[] = [
      {
        id: generateId(), userId, name: 'Push Day — PPL', description: 'Chest, shoulders, triceps', tags: ['ppl', 'push', 'chest'],
        exercises: [makeTE(EX.benchPress, 0, 4, 5, 180), makeTE(EX.inclineBench, 1, 3, 10, 90), makeTE(EX.overheadPress, 2, 3, 8, 120), makeTE(EX.lateralRaise, 3, 3, 15, 60), makeTE(EX.tricepPushdown, 4, 3, 12, 60), makeTE(EX.skullCrushers, 5, 3, 10, 60)],
        estimatedDuration: 60, createdAt: daysAgo(89), updatedAt: daysAgo(89), version: 1
      },
      {
        id: generateId(), userId, name: 'Pull Day — PPL', description: 'Back and biceps', tags: ['ppl', 'pull', 'back'],
        exercises: [makeTE(EX.deadlift, 0, 3, 4, 180), makeTE(EX.barbellRow, 1, 3, 8, 120), makeTE(EX.pullUp, 2, 3, 8, 90), makeTE(EX.latPulldown, 3, 3, 12, 75), makeTE(EX.barbellCurl, 4, 3, 12, 60), makeTE(EX.hammerCurl, 5, 3, 12, 60)],
        estimatedDuration: 60, createdAt: daysAgo(89), updatedAt: daysAgo(89), version: 1
      },
      {
        id: generateId(), userId, name: 'Leg Day — PPL', description: 'Quads, hamstrings, glutes, calves', tags: ['ppl', 'legs', 'quads'],
        exercises: [makeTE(EX.squat, 0, 4, 5, 180), makeTE(EX.rdl, 1, 3, 8, 120), makeTE(EX.legPress, 2, 3, 12, 90), makeTE(EX.legExtension, 3, 3, 15, 60), makeTE(EX.legCurl, 4, 3, 12, 60), makeTE(EX.hipThrust, 5, 3, 12, 90), makeTE(EX.calfRaise, 6, 4, 15, 45)],
        estimatedDuration: 70, createdAt: daysAgo(89), updatedAt: daysAgo(89), version: 1
      },
    ];
    storageService.set(templatesKey, templates);

    // 4. PROGRAM (only if templates just seeded)
    const existingPrograms = storageService.get<Program[]>(programsKey) ?? [];
    if (existingPrograms.length === 0) {
      storageService.set(programsKey, [{
        id: generateId(), userId, name: 'Push / Pull / Legs (6-day)',
        description: 'The classic PPL split running twice per week.',
        durationWeeks: 12, isActive: true, startedAt: daysAgo(89),
        days: [
          { id: generateId(), dayOfWeek: 1, templateId: templates[0].id, name: 'Push', isRestDay: false },
          { id: generateId(), dayOfWeek: 2, templateId: templates[1].id, name: 'Pull', isRestDay: false },
          { id: generateId(), dayOfWeek: 3, templateId: templates[2].id, name: 'Legs', isRestDay: false },
          { id: generateId(), dayOfWeek: 4, templateId: undefined, name: 'Rest', isRestDay: true },
          { id: generateId(), dayOfWeek: 5, templateId: templates[0].id, name: 'Push', isRestDay: false },
          { id: generateId(), dayOfWeek: 6, templateId: templates[1].id, name: 'Pull', isRestDay: false },
          { id: generateId(), dayOfWeek: 0, templateId: templates[2].id, name: 'Legs', isRestDay: false },
        ],
        createdAt: daysAgo(89), updatedAt: daysAgo(89), version: 1,
      } as Program]);
    }
  }
}

// STARTER DATA (for new users who opt in after registration)
export async function seedStarterData(userId: string): Promise<void> {
  const existing = await sessionRepo.getByUser(userId);
  if (existing.length > 0) return;

  const sampleDays = [6, 3];
  const tmpls = [PUSH_DAY, LEG_DAY];

  for (let i = 0; i < sampleDays.length; i++) {
    const tmpl = tmpls[i];
    const sessionId = generateId();
    const startedAt = daysAgo(sampleDays[i], 18);
    const durationSeconds = 2700;
    const exercises = tmpl.exercises.slice(0, 3).map((ex, order) =>
      makeSessionExercise(ex.id, sessionId, order, ex.sets.slice(0, 3).map(s => ({ weight: s.w, reps: s.r })))
    );
    await sessionRepo.save({
      id: sessionId, userId, name: tmpl.name, status: 'completed',
      startedAt, endedAt: new Date(new Date(startedAt).getTime() + durationSeconds * 1000).toISOString(),
      durationSeconds, exercises,
      totalVolume: exercises.reduce((t, ex) => t + ex.sets.reduce((st, s) => st + s.weight * s.reps, 0), 0),
      totalSets: exercises.reduce((t, ex) => t + ex.sets.length, 0),
      createdAt: startedAt, updatedAt: startedAt, version: 1,
    });
  }
}
