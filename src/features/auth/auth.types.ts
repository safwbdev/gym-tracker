import type { User, UserSettings } from '../../types';

export type LocalUser = User;

export type { UserSettings };

// Persisted session (stored in localStorage)

export interface AuthSession {
  userId: string;
  email: string;
  name: string;
  createdAt: string;
  expiresAt: string;   // soft expiry — 30 days
}

// Auth operation results

export interface AuthResult {
  success: boolean;
  user?: LocalUser;
  error?: string;
}

// Registration form payload

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  fitnessGoal?: string;
}

// Login form payload

export interface LoginPayload {
  email: string;
  password: string;
}

// Onboarding choice after registration

export type OnboardingChoice = 'demo_data' | 'clean';

// Demo account constants

export const DEMO_EMAIL = 'demo@pulsetrack.app';
export const DEMO_PASSWORD = 'Demo123!';
export const DEMO_USER_ID = 'demo-user-fixed-id-001';
