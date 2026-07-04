import type { Request, Response, NextFunction } from 'express';
import { AuthError } from '../../lib/errors/index.js';
import { jwtService } from '../../services/auth/jwt.service.js';

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new AuthError('Missing or invalid authorization header');
    }

    const token = header.slice(7);
    const payload = jwtService.verify(token);

    if (await jwtService.isBlacklisted(payload.jti)) {
      throw new AuthError('Token has been revoked');
    }

    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch (error) {
    next(error instanceof AuthError ? error : new AuthError('Invalid token'));
  }
}
