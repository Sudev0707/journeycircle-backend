import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import { authenticateSocket } from './auth.socket.js';
import { registerTrackingHandlers } from './handlers/tracking.handler.js';
import { registerSharingHandlers } from './handlers/sharing.handler.js';
import { SOCKET_ROOMS } from './rooms.js';
import { logger } from '../../lib/logger/index.js';
import { corsOptions } from '../../config/cors.js';
import { createRedisAdapter } from '../infrastructure/redis/adapter.js';

export async function createSocketServer(httpServer: HttpServer): Promise<Server> {
  const io = new Server(httpServer, {
    cors: { origin: corsOptions.origin, credentials: true },
    transports: ['websocket', 'polling'],
  });

  const adapter = await createRedisAdapter();
  io.adapter(adapter);

  io.use(async (socket, next) => {
    try {
      const user = await authenticateSocket(socket);
      socket.data.userId = user.userId;
      socket.data.email = user.email;
      next();
    } catch (error) {
      next(error as Error);
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId as string;
    socket.join(SOCKET_ROOMS.user(userId));
    logger.info('socket connected', { userId, socketId: socket.id, service: 'fargate-ws' });

    registerTrackingHandlers(io, socket, userId);
    registerSharingHandlers(io, socket, userId);

    socket.on('disconnect', () => {
      logger.info('socket disconnected', { userId, socketId: socket.id, service: 'fargate-ws' });
    });
  });

  return io;
}
