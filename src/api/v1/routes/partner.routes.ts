import { Router } from 'express';
import * as partnerController from '../../../controllers/partner.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.post('/invite', partnerController.invite);
router.get('/invitations', partnerController.listInvitations);
router.get('/nearby', partnerController.nearby);
router.post('/accept/:id', partnerController.accept);
router.post('/reject/:id', partnerController.reject);
router.get('/', partnerController.list);
router.get('/:id', partnerController.getById);
router.put('/:id/share', partnerController.toggleShare);
router.delete('/:id', partnerController.remove);

export default router;
