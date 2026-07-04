import type { TransportType } from '../config/constants.js';

export interface UserSettings {
  dailyGoalKm: number;
  weeklyGoalKm: number;
  theme: 'light' | 'dark' | 'system';
  units: 'metric' | 'imperial';
  backgroundTracking: boolean;
  pushNotifications: boolean;
}

export interface UserStats {
  totalDistanceKm: number;
  totalTrips: number;
  currentStreakDays: number;
  bestStreakDays: number;
}

export interface OAuthProvider {
  provider: 'google' | 'apple';
  providerId: string;
}

export interface IUser {
  email: string;
  passwordHash?: string;
  displayName: string;
  avatarUrl?: string;
  isVerified: boolean;
  settings: UserSettings;
  stats: UserStats;
  oauthProviders: OAuthProvider[];
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose schema — install mongoose and implement at build time
export const UserModel = {
  modelName: 'User',
} as const;

export type { TransportType };
