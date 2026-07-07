import { Router } from 'express';
import * as tripController from '../../../controllers/trip.controller.js';
import * as exportController from '../../../controllers/export.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.post('/start', tripController.startTrip);
router.get('/export/gpx/:id', exportController.exportGpx);
router.get('/export/pdf/:id', exportController.exportPdf);
router.get('/', tripController.listTrips);
router.get('/:id', tripController.getTrip);
router.post('/:id/waypoints', tripController.addWaypoints);
router.put('/:id/pause', tripController.pauseTrip);
router.put('/:id/resume', tripController.resumeTrip);
router.put('/:id/end', tripController.endTrip);
router.put('/:id', tripController.updateTrip);
router.delete('/:id', tripController.deleteTrip);
router.post('/:id/favorite', tripController.toggleFavorite);
router.post('/:id/share/partner', tripController.shareWithPartner);
router.post('/:id/share/group', tripController.shareWithGroup);
router.delete('/:id/share/:shareId', tripController.removeShare);

export default router;
