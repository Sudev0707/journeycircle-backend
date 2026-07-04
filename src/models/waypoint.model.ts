import type { GeoJsonPoint } from '../types/trip.types.js';

export interface IWaypoint {
  tripId: string;
  location: GeoJsonPoint;
  altitude?: number;
  speedKmh?: number;
  accuracyM?: number;
  timestamp: Date;
}

export const WaypointModel = {
  modelName: 'Waypoint',
  indexes: [
    { tripId: 1, timestamp: 1 },
    { location: '2dsphere' },
  ],
} as const;
