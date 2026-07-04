export const cacheService = {
  get: async <T>(_key: string): Promise<T | null> => null,
  set: async (_key: string, _value: unknown, _ttlSeconds?: number) => { /* Redis */ },
  del: async (_key: string) => { /* Redis */ },
  invalidateUser: async (_userId: string) => { /* Redis pattern delete */ },
  invalidateTrips: async (_userId: string) => { /* Redis pattern delete */ },
};
