import type { Server, Socket } from 'socket.io';
import {
  SOCKET_EVENTS,
  type ShareLocationPayload,
  type GroupSharePayload,
} from '../../../types/socket.types.js';
import { locationService } from '../../../services/location/location.service.js';
import { SOCKET_ROOMS } from '../rooms.js';

export function registerSharingHandlers(io: Server, socket: Socket, userId: string): void {
  socket.on(SOCKET_EVENTS.CLIENT.SHARE_START, async (payload: ShareLocationPayload) => {
    await locationService.startShare(userId, payload.partnerId, payload.durationSeconds);
    const room = SOCKET_ROOMS.partner(userId, payload.partnerId);
    socket.join(room);
    io.to(room).emit(SOCKET_EVENTS.SERVER.PARTNER_STARTED, { userId });
  });

  socket.on(SOCKET_EVENTS.CLIENT.SHARE_STOP, async (payload: { partnerId: string }) => {
    await locationService.stopShare(userId, payload.partnerId);
    const room = SOCKET_ROOMS.partner(userId, payload.partnerId);
    io.to(room).emit(SOCKET_EVENTS.SERVER.PARTNER_STOPPED, { userId });
    socket.leave(room);
  });

  socket.on(SOCKET_EVENTS.CLIENT.SHARE_GROUP, async (payload: GroupSharePayload) => {
    const room = SOCKET_ROOMS.group(payload.groupId);
    socket.join(room);
    void payload.durationSeconds;
  });

  socket.on(SOCKET_EVENTS.CLIENT.SHARE_GROUP_STOP, (payload: { groupId: string }) => {
    socket.leave(SOCKET_ROOMS.group(payload.groupId));
  });

  socket.on(SOCKET_EVENTS.CLIENT.LOCATION_REQUEST, async (payload: { partnerId: string }) => {
    const location = await locationService.getCachedLocation(payload.partnerId);
    if (location) {
      socket.emit(SOCKET_EVENTS.SERVER.PARTNER_LOCATION, {
        userId: payload.partnerId,
        location,
        timestamp: Date.now(),
      });
    }
  });
}
