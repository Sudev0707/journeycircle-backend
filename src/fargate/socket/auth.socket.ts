import type { Socket } from 'socket.io';
import { jwtService } from '../../services/auth/jwt.service.js';
import { AuthError } from '../../lib/errors/index.js';

export async function authenticateSocket(socket: Socket): Promise<{ userId: string; email: string }> {
  const token = socket.handshake.auth?.token as string | undefined;
  if (!token) throw new AuthError('Socket authentication required');

  const payload = jwtService.verify(token);
  if (await jwtService.isBlacklisted(payload.jti)) {
    throw new AuthError('Token revoked');
  }

  return { userId: payload.sub, email: payload.email };
}
