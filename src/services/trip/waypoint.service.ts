import type { WaypointInput } from '../../types/trip.types.js';

export const waypointService = {
  bulkInsert: async (_tripId: string, _waypoints: WaypointInput[]) => { throw new Error('Not implemented'); },
  getByTripId: async (_tripId: string) => { throw new Error('Not implemented'); },
  deleteByTripId: async (_tripId: string) => { /* cascade on trip delete */ },
};
