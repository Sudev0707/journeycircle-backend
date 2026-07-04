import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import { fargateEnv } from '../../config/env.js';
import { logger } from '../../../lib/logger/index.js';

/** Redis-protocol connection for Socket.IO pub/sub across Fargate tasks. */
export async function createRedisAdapter() {
  const pubClient = createClient({ url: fargateEnv.UPSTASH_REDIS_URL });
  const subClient = pubClient.duplicate();

  pubClient.on('error', (err) => logger.error('Redis pub client error', { error: String(err) }));
  subClient.on('error', (err) => logger.error('Redis sub client error', { error: String(err) }));

  await Promise.all([pubClient.connect(), subClient.connect()]);

  return createAdapter(pubClient, subClient);
}
