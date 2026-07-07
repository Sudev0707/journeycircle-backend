import { Router } from 'express';
import * as userController from '../../../controllers/user.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/me', userController.getMe);
router.put('/me', userController.updateMe);
router.put('/me/password', userController.updatePassword);
router.put('/me/settings', userController.updateSettings);
router.get('/me/stats', userController.getStats);
router.delete('/me', userController.deleteAccount);

export default router;
