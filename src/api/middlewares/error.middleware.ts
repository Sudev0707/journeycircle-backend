import type { Request, Response, NextFunction } from 'express';
import { AppError, InternalError } from '../../lib/errors/index.js';
import { sendError } from '../../lib/response.js';
import { logger } from '../../lib/logger/index.js';

export function errorMiddleware(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const isAppError = err instanceof AppError;
  const error = isAppError ? err : new InternalError();

  // Always log the ORIGINAL error — this is what actually broke
  logger.error(err.message, {
    requestId: req.requestId,
    userId: req.user?.id,
    path: req.path,
    method: req.method,
    stack: err.stack,
    code: isAppError ? (err as AppError).code : undefined,
    isOperational: isAppError,
  });

  sendError(res, error.statusCode, error.code ?? 'ERROR', error.message);
}