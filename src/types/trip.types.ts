import type { TransportType } from '../config/constants.js';

export interface GeoJsonPoint {
  type: 'Point';
  coordinates: [number, number];
}

export interface GeoJsonLineString {
  type: 'LineString';
  coordinates: [number, number][];
}

export interface TripTimelineEntry {
  label: string;
  timestamp: Date;
  location?: GeoJsonPoint;
}

export interface TripSummary {
  id: string;
  title: string;
  transportType: TransportType;
  distanceKm: number;
  durationSeconds: number;
  isFavorite: boolean;
  startedAt: Date;
  endedAt?: Date;
}

export interface WaypointInput {
  lat: number;
  lng: number;
  altitude?: number;
  speedKmh?: number;
  accuracyM?: number;
  timestamp: Date;
}
