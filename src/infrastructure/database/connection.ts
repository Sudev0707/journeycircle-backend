import mongoose from 'mongoose';
import { env } from '../../config/env.js';
import { logger } from '../../lib/logger/index.js';

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function connectDatabase(): Promise<void> {
  if (isDatabaseConnected()) return;

  await mongoose.connect(env.MONGODB_URI, {
    dbName: env.MONGODB_DATABASE,
    maxPoolSize: env.MONGODB_POOL_SIZE,
  });

  logger.info('MongoDB connected', {
    database: env.MONGODB_DATABASE,
    host: mongoose.connection.host,
  });
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 0) return;

  await mongoose.disconnect();
  logger.info('MongoDB disconnected');
}
