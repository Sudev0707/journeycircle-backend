import { Router } from 'express';
import * as groupController from '../../../controllers/group.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import * as schemas from '../validators/group.validator.js';
import { env } from '../../../config/env.js';

const router = Router();

router.use(authenticate);

if (env.ENABLE_GROUPS) {
  router.post('/', validate(schemas.createGroupSchema), groupController.create);
  router.get('/', groupController.list);
  router.get('/:id', groupController.getById);
  router.put('/:id', validate(schemas.updateGroupSchema), groupController.update);
  router.delete('/:id', groupController.remove);
  router.post('/:id/members', validate(schemas.addMemberSchema), groupController.addMember);
  router.delete('/:id/members/:userId', groupController.removeMember);
  router.post('/:id/share-location', validate(schemas.groupShareSchema), groupController.shareLocation);
  router.post('/:id/stop-sharing', groupController.stopSharing);
}

export default router;
