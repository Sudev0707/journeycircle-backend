import { Router } from 'express';
import * as analyticsController from '../../../controllers/analytics.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { env } from '../../../config/env.js';

const router = Router();

router.use(authenticate);

if (env.ENABLE_ANALYTICS) {
  router.get('/summary', analyticsController.summary);
  router.get('/weekly', analyticsController.weekly);
  router.get('/monthly', analyticsController.monthly);
  router.get('/transport-mix', analyticsController.transportMix);
  router.get('/achievements', analyticsController.achievements);
}

export default router;
