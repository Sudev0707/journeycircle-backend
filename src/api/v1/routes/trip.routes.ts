import { Router } from 'express';
import * as tripController from '../../../controllers/trip.controller.js';
import * as exportController from '../../../controllers/export.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import * as schemas from '../validators/trip.validator.js';

const router = Router();

router.use(authenticate);

router.post('/start', validate(schemas.startTripSchema), tripController.startTrip);
router.get('/export/gpx/:id', exportController.exportGpx);
router.get('/export/pdf/:id', exportController.exportPdf);
router.get('/', validate(schemas.listTripsSchema, 'query'), tripController.listTrips);
router.get('/:id', tripController.getTrip);
router.post('/:id/waypoints', validate(schemas.addWaypointsSchema), tripController.addWaypoints);
router.put('/:id/pause', tripController.pauseTrip);
router.put('/:id/resume', tripController.resumeTrip);
router.put('/:id/end', tripController.endTrip);
router.put('/:id', validate(schemas.updateTripSchema), tripController.updateTrip);
router.delete('/:id', tripController.deleteTrip);
router.post('/:id/favorite', tripController.toggleFavorite);
router.post('/:id/share/partner', validate(schemas.shareTripSchema), tripController.shareWithPartner);
router.post('/:id/share/group', validate(schemas.shareTripSchema), tripController.shareWithGroup);
router.delete('/:id/share/:shareId', tripController.removeShare);

export default router;
