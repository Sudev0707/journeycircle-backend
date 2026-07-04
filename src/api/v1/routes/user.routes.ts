import { Router } from 'express';
import * as userController from '../../../controllers/user.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import * as schemas from '../validators/user.validator.js';

const router = Router();

router.use(authenticate);

router.get('/me', userController.getMe);
router.put('/me', validate(schemas.updateProfileSchema), userController.updateMe);
router.put('/me/password', validate(schemas.updatePasswordSchema), userController.updatePassword);
router.put('/me/settings', validate(schemas.updateSettingsSchema), userController.updateSettings);
router.get('/me/stats', userController.getStats);
router.delete('/me', userController.deleteAccount);

export default router;
