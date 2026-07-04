import type { Request, Response, NextFunction } from 'express';

/** Zod schema placeholder — install zod and replace `unknown` with ZodSchema */
export function validate(_schema: unknown, _source: 'body' | 'query' | 'params' = 'body') {
  return (_req: Request, _res: Response, next: NextFunction): void => {
    next();
  };
}
