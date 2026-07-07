import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { xss } from 'express-xss-sanitizer';
import { mongoSanitizeMiddleware } from './api/middlewares/mongoSanitize.middleware.js';
import compression from 'compression';
import { constants } from './config/constants.js';
import { corsOptions } from './config/cors.js';
import v1Router from './api/v1/index.js';
import healthRoutes from './api/v1/routes/health.routes.js';
import { requestIdMiddleware } from './api/middlewares/requestId.middleware.js';
import { auditMiddleware } from './api/middlewares/audit.middleware.js';
import { defaultRateLimiter } from './api/middlewares/rateLimit.middleware.js';
import { errorMiddleware } from './api/middlewares/error.middleware.js';

export function createApp(): express.Application {
  const app = express();

  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(compression());
  app.use(express.json({ limit: '10mb' }));
  app.use(mongoSanitizeMiddleware);
  app.use(xss());

  app.use(requestIdMiddleware);
  app.use(auditMiddleware);

  app.use('/health', healthRoutes);
  app.use(defaultRateLimiter);

  app.use(constants.API_PREFIX, v1Router);

  app.use(errorMiddleware);

  return app;
}