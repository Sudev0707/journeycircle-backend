import type { Server, Socket } from 'socket.io';
import { SOCKET_EVENTS } from '../../../types/socket.types.js';
import { locationService } from '../../../services/location/location.service.js';
import { logger } from '../../../lib/logger/index.js';
import type { LocationUpdatePayload } from '../../../types/socket.types.js';

export function registerTrackingHandlers(io: Server, socket: Socket, userId: string): void {
  socket.on(SOCKET_EVENTS.CLIENT.TRACK_LOCATION, async (payload: LocationUpdatePayload) => {
    await locationService.cacheLocation(userId, payload);
    socket.emit(SOCKET_EVENTS.SERVER.TRACK_ACK, { timestamp: Date.now() });
    void io;
  });

  socket.on(SOCKET_EVENTS.CLIENT.TRACK_START, () => {
    logger.debug('track:start', { userId });
  });

  socket.on(SOCKET_EVENTS.CLIENT.TRACK_PAUSE, () => {
    logger.debug('track:pause', { userId });
  });

  socket.on(SOCKET_EVENTS.CLIENT.TRACK_RESUME, () => {
    logger.debug('track:resume', { userId });
  });

  socket.on(SOCKET_EVENTS.CLIENT.TRACK_STOP, () => {
    logger.debug('track:stop', { userId });
  });
}
