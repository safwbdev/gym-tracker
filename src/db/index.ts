import { openDB, type IDBPDatabase } from 'idb';
import type { Exercise, WorkoutSession, PersonalRecord } from '../types';

const DB_NAME = 'pulsetrack-db';
const DB_VERSION = 1;

export type PulseDB = {
  exercises: {
    key: string;
    value: Exercise;
    indexes: { 'by-name': string; 'by-muscle': string };
  };
  workout_sessions: {
    key: string;
    value: WorkoutSession;
    indexes: { 'by-user': string; 'by-date': string; 'by-status': string };
  };
  personal_records: {
    key: string;
    value: PersonalRecord;
    indexes: { 'by-exercise': string; 'by-user': string };
  };
};

let dbPromise: Promise<IDBPDatabase<PulseDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<PulseDB>> {
  if (!dbPromise) {
    dbPromise = openDB<PulseDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // exercises store
        if (!db.objectStoreNames.contains('exercises')) {
          const exStore = db.createObjectStore('exercises', { keyPath: 'id' });
          exStore.createIndex('by-name', 'name');
          exStore.createIndex('by-muscle', 'muscleGroups');
        }

        // workout_sessions store
        if (!db.objectStoreNames.contains('workout_sessions')) {
          const wsStore = db.createObjectStore('workout_sessions', { keyPath: 'id' });
          wsStore.createIndex('by-user', 'userId');
          wsStore.createIndex('by-date', 'startedAt');
          wsStore.createIndex('by-status', 'status');
        }

        // personal_records store
        if (!db.objectStoreNames.contains('personal_records')) {
          const prStore = db.createObjectStore('personal_records', { keyPath: 'id' });
          prStore.createIndex('by-exercise', 'exerciseId');
          prStore.createIndex('by-user', 'userId');
        }
      },
    });
  }
  return dbPromise;
}

// EXERCISE REPOSITORY

export const exerciseRepo = {
  async getAll(): Promise<Exercise[]> {
    const db = await getDB();
    return db.getAll('exercises');
  },

  async getById(id: string): Promise<Exercise | undefined> {
    const db = await getDB();
    return db.get('exercises', id);
  },

  async save(exercise: Exercise): Promise<void> {
    const db = await getDB();
    await db.put('exercises', exercise);
  },

  async saveMany(exercises: Exercise[]): Promise<void> {
    const db = await getDB();
    const tx = db.transaction('exercises', 'readwrite');
    await Promise.all([...exercises.map((e) => tx.store.put(e)), tx.done]);
  },

  async delete(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('exercises', id);
  },

  async count(): Promise<number> {
    const db = await getDB();
    return db.count('exercises');
  },
};

// WORKOUT SESSION REPOSITORY

export const sessionRepo = {
  async getAll(): Promise<WorkoutSession[]> {
    const db = await getDB();
    return db.getAll('workout_sessions');
  },

  async getById(id: string): Promise<WorkoutSession | undefined> {
    const db = await getDB();
    return db.get('workout_sessions', id);
  },

  async getByUser(userId: string): Promise<WorkoutSession[]> {
    const db = await getDB();
    return db.getAllFromIndex('workout_sessions', 'by-user', userId);
  },

  async getActive(): Promise<WorkoutSession | undefined> {
    const db = await getDB();
    const sessions = await db.getAllFromIndex('workout_sessions', 'by-status', 'active');
    return sessions[0];
  },

  async save(session: WorkoutSession): Promise<void> {
    const db = await getDB();
    await db.put('workout_sessions', session);
  },

  async delete(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('workout_sessions', id);
  },
};

// PERSONAL RECORDS REPOSITORY

export const prRepo = {
  async getAll(): Promise<PersonalRecord[]> {
    const db = await getDB();
    return db.getAll('personal_records');
  },

  async getByExercise(exerciseId: string): Promise<PersonalRecord[]> {
    const db = await getDB();
    return db.getAllFromIndex('personal_records', 'by-exercise', exerciseId);
  },

  async save(pr: PersonalRecord): Promise<void> {
    const db = await getDB();
    await db.put('personal_records', pr);
  },
};
