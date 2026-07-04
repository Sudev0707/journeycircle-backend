import type { Request, Response, NextFunction } from 'express';
import { AppError, InternalError } from '../../lib/errors/index.js';
import { sendError } from '../../lib/response.js';
import { logger } from '../../lib/logger/index.js';
import { env } from '../../config/env.js';

export function errorMiddleware(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const error = err instanceof AppError ? err : new InternalError();

  logger.error(error.message, {
    requestId: req.requestId,
    userId: req.user?.id,
    stack: env.NODE_ENV === 'development' ? error.stack : undefined,
    code: error instanceof AppError ? error.code : undefined,
  });

  sendError(res, error.statusCode, error.code ?? 'ERROR', error.message);
}
