import { createServer } from 'node:http';
import express from 'express';
import { connectDatabase, disconnectDatabase } from '../infrastructure/database/connection.js';
import { createSocketServer } from './socket/index.js';
import { fargateEnv } from './config/env.js';
import { logger } from '../lib/logger/index.js';

/** ECS Fargate entry — Socket.IO runs here, NOT in Lambda. */
async function bootstrap(): Promise<void> {
  await connectDatabase();

  const app = express();
  app.get('/health', (_req, res) => {
    res.json({ success: true, service: 'journeycircle-ws', status: 'ok' });
  });

  const httpServer = createServer(app);
  await createSocketServer(httpServer);

  httpServer.listen(fargateEnv.WS_PORT, () => {
    logger.info('JourneyCircle WebSocket service listening', {
      port: fargateEnv.WS_PORT,
      env: fargateEnv.NODE_ENV,
      service: 'fargate-ws',
    });
  });

  const shutdown = async (signal: string) => {
    logger.info('WebSocket service shutting down', { signal, service: 'fargate-ws' });
    httpServer.close();
    await disconnectDatabase();
    process.exit(0);
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

bootstrap().catch((error) => {
  logger.error('Failed to start WebSocket service', { error: String(error), service: 'fargate-ws' });
  process.exit(1);
});
