import { Router } from 'express';
import * as partnerController from '../../../controllers/partner.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import * as schemas from '../validators/partner.validator.js';

const router = Router();

router.use(authenticate);

router.post('/invite', validate(schemas.invitePartnerSchema), partnerController.invite);
router.get('/invitations', partnerController.listInvitations);
router.get('/nearby', validate(schemas.nearbySchema, 'query'), partnerController.nearby);
router.post('/accept/:id', partnerController.accept);
router.post('/reject/:id', partnerController.reject);
router.get('/', partnerController.list);
router.get('/:id', partnerController.getById);
router.put('/:id/share', validate(schemas.toggleShareSchema), partnerController.toggleShare);
router.delete('/:id', partnerController.remove);

export default router;
