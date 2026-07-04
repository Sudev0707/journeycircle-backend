import { createServer } from 'node:http';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './infrastructure/database/connection.js';
import { disconnectRedis } from './infrastructure/redis/client.js';
import { logger } from './lib/logger/index.js';

/** Local development entry — REST API only. WebSocket runs on ws-service (Fargate). */
async function bootstrap(): Promise<void> {
  await connectDatabase();

  const app = createApp();
  const httpServer = createServer(app);

  httpServer.listen(env.PORT, () => {
    logger.info(`${env.APP_NAME} API listening`, {
      port: env.PORT,
      env: env.NODE_ENV,
      wsService: 'Run separately via npm run dev:ws',
    });
  });

  const shutdown = async (signal: string) => {
    logger.info('Shutting down API', { signal });
    httpServer.close();
    await disconnectDatabase();
    await disconnectRedis();
    process.exit(0);
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

bootstrap().catch((error) => {
  logger.error('Failed to start API server', { error: String(error) });
  process.exit(1);
});
