import type { LocationUpdatePayload } from '../../types/socket.types.js';

export const locationService = {
  cacheLocation: async (_userId: string, _payload: LocationUpdatePayload) => { /* Redis TTL 30s */ },
  getCachedLocation: async (_userId: string) => null,
  startShare: async (_userId: string, _partnerId: string, _durationSeconds: number) => { /* Redis */ },
  stopShare: async (_userId: string, _partnerId: string) => { /* Redis */ },
};
