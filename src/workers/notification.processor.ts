import type { NotificationJobData } from '../types/queue.types.js';

export async function processNotificationJob(data: NotificationJobData): Promise<void> {
  void data;
  /* FCM push notifications */
}
