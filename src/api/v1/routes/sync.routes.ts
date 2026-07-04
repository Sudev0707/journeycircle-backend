import { Router } from 'express';
import * as syncController from '../../../controllers/sync.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { env } from '../../../config/env.js';

const router = Router();

router.use(authenticate);

if (env.ENABLE_OFFLINE_SYNC) {
  router.post('/trips', syncController.syncTrips);
  router.post('/trips/:tripId/waypoints', syncController.syncWaypoints);
}

export default router;
