import type { RequestHandler } from 'express';
import { getDefaultRateLimiter, getAuthRateLimiter } from '../../infrastructure/redis/ratelimit.js';
import { logger } from '../../lib/logger/index.js';

function isExemptFromRateLimit(path: string): boolean {
  return (
    path === '/health' ||
    path.startsWith('/health/') ||
    path === '/api/v1/health' ||
    path.startsWith('/api/v1/health/')
  );
}

/** Upstash-backed rate limiting for serverless Lambda deployments. */
export function createRateLimiter(options?: { auth?: boolean }): RequestHandler {
  const limiter = options?.auth ? getAuthRateLimiter() : getDefaultRateLimiter();

  return async (req, res, next) => {
    const path = req.originalUrl.split('?')[0] ?? req.path;
    if (isExemptFromRateLimit(path)) {
      next();
      return;
    }

    try {
      const identifier = req.ip ?? 'unknown';
      const result = await limiter.limit(identifier);

      res.setHeader('X-RateLimit-Limit', result.limit);
      res.setHeader('X-RateLimit-Remaining', result.remaining);
      res.setHeader('X-RateLimit-Reset', result.reset);

      if (!result.success) {
        res.status(429).json({
          success: false,
          error: 'Too many requests, please try again later',
        });
        return;
      }

      next();
    } catch (error) {
      logger.warn('Rate limiter unavailable, allowing request', { path, error: String(error) });
      next();
    }
  };
}

export const defaultRateLimiter = createRateLimiter();
export const authRateLimiter = createRateLimiter({ auth: true });
