import type { RequestHandler } from 'express';
import mongoSanitize from 'express-mongo-sanitize';

const { sanitize } = mongoSanitize as typeof mongoSanitize & {
  sanitize: (target: object) => object;
};

/** Express 5 compatible — req.query is getter-only; sanitize in place instead of reassigning. */
export const mongoSanitizeMiddleware: RequestHandler = (req, _res, next) => {
  if (req.body) sanitize(req.body);
  if (req.params) sanitize(req.params);
  if (req.headers) sanitize(req.headers);
  if (req.query) sanitize(req.query);
  next();
};
