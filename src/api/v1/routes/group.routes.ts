import { Router } from 'express';
import * as groupController from '../../../controllers/group.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { env } from '../../../config/env.js';

const router = Router();

router.use(authenticate);

if (env.ENABLE_GROUPS) {
  router.post('/', groupController.create);
  router.get('/', groupController.list);
  router.get('/:id', groupController.getById);
  router.put('/:id', groupController.update);
  router.delete('/:id', groupController.remove);
  router.post('/:id/members', groupController.addMember);
  router.delete('/:id/members/:userId', groupController.removeMember);
  router.post('/:id/share-location', groupController.shareLocation);
  router.post('/:id/stop-sharing', groupController.stopSharing);
}

export default router;
