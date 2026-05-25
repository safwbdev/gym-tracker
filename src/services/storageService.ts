// storageService — centralized localStorage abstraction

const STORAGE_VERSION = 1;
const VERSION_KEY = '__pulsetrack_version__';

export const storageService = {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch {
      console.warn(`[storageService] Failed to read key "${key}"`);
      return null;
    }
  },

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`[storageService] Failed to write key "${key}"`, e);
    }
  },

  update<T>(key: string, updaterFn: (prev: T | null) => T): void {
    const prev = this.get<T>(key);
    const next = updaterFn(prev);
    this.set(key, next);
  },

  delete(key: string): void {
    localStorage.removeItem(key);
  },

  clear(): void {
    localStorage.clear();
  },

  keys(): string[] {
    return Object.keys(localStorage);
  },

  has(key: string): boolean {
    return localStorage.getItem(key) !== null;
  },

  getVersion(): number {
    return this.get<number>(VERSION_KEY) ?? 0;
  },

  setVersion(v: number): void {
    this.set(VERSION_KEY, v);
  },
};

// STORAGE KEYS

export const STORAGE_KEYS = {
  SESSION: 'pulsetrack:session',
  USERS: 'pulsetrack:users',
  SETTINGS: 'pulsetrack:settings',
  THEME: 'pulsetrack:theme',
  ACTIVE_SESSION: 'pulsetrack:active_workout_session',
  GOALS: 'pulsetrack:goals',
  PROGRAMS: 'pulsetrack:programs',
  TEMPLATES: 'pulsetrack:templates',
  PERSONAL_RECORDS: 'pulsetrack:prs',
  FEATURE_FLAGS: 'pulsetrack:flags',
} as const;

// MIGRATION RUNNER

export function runMigrations(): void {
  const currentVersion = storageService.getVersion();
  if (currentVersion < STORAGE_VERSION) {
    console.info(`[migrations] Running from v${currentVersion} → v${STORAGE_VERSION}`);
    // Future migrations go here
    storageService.setVersion(STORAGE_VERSION);
  }
}
