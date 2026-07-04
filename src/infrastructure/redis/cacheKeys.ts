export const cacheKeys = {
  user: (userId: string) => `user:${userId}`,
  otp: (email: string) => `otp:${email}`,
  location: (userId: string) => `location:${userId}`,
  share: (userId: string, partnerId: string) => `share:${userId}:${partnerId}`,
  activeShares: (userId: string) => `active_shares:${userId}`,
  tripsList: (userId: string, page: number) => `trips:user:${userId}:page:${page}`,
  trip: (tripId: string) => `trip:${tripId}`,
  analytics: (userId: string, period: string) => `analytics:${userId}:${period}`,
  rateLimit: (ip: string, endpoint: string) => `rate:${ip}:${endpoint}`,
  tokenBlacklist: (jti: string) => `blacklist:${jti}`,
} as const;
