import { Redis } from '@upstash/redis';
import { env } from '../../config/env.js';
import { logger } from '../../lib/logger/index.js';

let redis: Redis | null = null;

/** Singleton Upstash REST client — safe for Lambda warm starts (no persistent TCP). */
export function getUpstashRedis(): Redis {
  if (!redis) {
    redis = new Redis({
      url: env.UPSTASH_REDIS_REST_URL,
      token: env.UPSTASH_REDIS_REST_TOKEN,
    });
    logger.info('Upstash Redis REST client initialized');
  }
  return redis;
}

export async function disconnectUpstashRedis(): Promise<void> {
  redis = null;
  logger.info('Upstash Redis client released');
}
