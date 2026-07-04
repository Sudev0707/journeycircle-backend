import type { Request, Response, NextFunction } from 'express';
import { logger } from '../../lib/logger/index.js';
import { maskEmail } from '../../utils/maskEmail.js';
import { sanitizeForLog } from '../../utils/sanitize.js';

const SENSITIVE_PATHS = ['/auth/login', '/auth/register', '/auth/reset-password'];

export function auditMiddleware(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const isSensitive = SENSITIVE_PATHS.some((p) => req.path.includes(p));

    logger.info('request', {
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration,
      userId: req.user?.id,
      ip: req.ip,
      ...(isSensitive && req.body && typeof req.body === 'object'
        ? { body: sanitizeForLog({ ...req.body, email: maskEmail(String(req.body.email ?? '')) }) }
        : {}),
    });
  });

  next();
}
