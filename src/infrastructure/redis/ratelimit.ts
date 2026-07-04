import { Ratelimit } from '@upstash/ratelimit';
import { getUpstashRedis } from './upstash.client.js';
import { env } from '../../config/env.js';

let defaultLimiter: Ratelimit | null = null;
let authLimiter: Ratelimit | null = null;

export function getDefaultRateLimiter(): Ratelimit {
  if (!defaultLimiter) {
    defaultLimiter = new Ratelimit({
      redis: getUpstashRedis(),
      limiter: Ratelimit.slidingWindow(env.RATE_LIMIT_MAX_REQUESTS, `${env.RATE_LIMIT_WINDOW_MS} ms`),
      prefix: 'rl:default',
    });
  }
  return defaultLimiter;
}

export function getAuthRateLimiter(): Ratelimit {
  if (!authLimiter) {
    authLimiter = new Ratelimit({
      redis: getUpstashRedis(),
      limiter: Ratelimit.slidingWindow(5, '1 m'),
      prefix: 'rl:auth',
    });
  }
  return authLimiter;
}
