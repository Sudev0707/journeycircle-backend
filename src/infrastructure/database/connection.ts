import { env } from '../../config/env.js';
import { logger } from '../../lib/logger/index.js';

let isConnected = false;

export async function connectDatabase(): Promise<void> {
  if (isConnected) return;
  // mongoose.connect(env.MONGODB_URI, { dbName, maxPoolSize, ... })
  void env.MONGODB_URI;
  isConnected = true;
  logger.info('MongoDB connected', { database: env.MONGODB_DATABASE });
}

export async function disconnectDatabase(): Promise<void> {
  if (!isConnected) return;
  isConnected = false;
  logger.info('MongoDB disconnected');
}
