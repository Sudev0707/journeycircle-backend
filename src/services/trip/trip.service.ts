import type { WaypointInput } from '../../types/trip.types.js';
import type { TransportType } from '../../config/constants.js';

export const tripService = {
  start: async (_userId: string, _transportType: TransportType) => { throw new Error('Not implemented'); },
  addWaypoints: async (_tripId: string, _userId: string, _waypoints: WaypointInput[]) => { throw new Error('Not implemented'); },
  pause: async (_tripId: string, _userId: string) => { throw new Error('Not implemented'); },
  resume: async (_tripId: string, _userId: string) => { throw new Error('Not implemented'); },
  end: async (_tripId: string, _userId: string) => { throw new Error('Not implemented'); },
  list: async (_userId: string, _query: unknown) => { throw new Error('Not implemented'); },
  getById: async (_tripId: string, _userId: string) => { throw new Error('Not implemented'); },
  update: async (_tripId: string, _userId: string, _data: unknown) => { throw new Error('Not implemented'); },
  delete: async (_tripId: string, _userId: string) => { throw new Error('Not implemented'); },
  toggleFavorite: async (_tripId: string, _userId: string) => { throw new Error('Not implemented'); },
  shareWithPartner: async (_tripId: string, _userId: string, _partnerId: string) => { throw new Error('Not implemented'); },
  shareWithGroup: async (_tripId: string, _userId: string, _groupId: string) => { throw new Error('Not implemented'); },
  removeShare: async (_tripId: string, _userId: string, _shareId: string) => { throw new Error('Not implemented'); },
};
