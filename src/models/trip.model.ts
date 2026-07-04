import type { TransportType } from '../config/constants.js';
import type { GeoJsonLineString, GeoJsonPoint, TripTimelineEntry } from '../types/trip.types.js';

export interface ITrip {
  userId: string;
  title: string;
  description?: string;
  transportType: TransportType;
  route?: GeoJsonLineString;
  startLocation?: GeoJsonPoint;
  endLocation?: GeoJsonPoint;
  distanceKm: number;
  durationSeconds: number;
  avgSpeedKmh?: number;
  maxSpeedKmh?: number;
  caloriesBurned?: number;
  weather?: Record<string, unknown>;
  tags: string[];
  notes?: string;
  isFavorite: boolean;
  isShared: boolean;
  sharedWith: string[];
  timeline: TripTimelineEntry[];
  startedAt: Date;
  endedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const TripModel = {
  modelName: 'Trip',
  indexes: [
    { userId: 1, startedAt: -1 },
    { userId: 1, transportType: 1 },
    { title: 'text', description: 'text' },
    { route: '2dsphere' },
    { startLocation: '2dsphere' },
    { endLocation: '2dsphere' },
  ],
} as const;
