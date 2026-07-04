import { Router } from 'express';
import { env } from '../../../config/env.js';

const router = Router();

router.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      app: env.APP_NAME,
      version: env.APP_VERSION,
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
