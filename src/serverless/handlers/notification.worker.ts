import { createSqsHandler } from '../lambda-context.js';
import { processNotificationJob } from '../../workers/notification.processor.js';
import type { NotificationJobData } from '../../types/queue.types.js';

export const handler = createSqsHandler<NotificationJobData>(
  processNotificationJob,
  'notificationWorker',
);
