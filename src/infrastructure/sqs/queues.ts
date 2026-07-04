import { SendMessageCommand } from '@aws-sdk/client-sqs';
import { env } from '../../config/env.js';
import { getSqsClient } from './client.js';
import type { QueueJobName, QueueMessage } from '../../types/queue.types.js';

export const QUEUE_NAMES = {
  EMAIL: 'email-queue',
  NOTIFICATION: 'notification-queue',
  ANALYTICS: 'analytics-queue',
  EXPORT: 'export-queue',
} as const;

const QUEUE_URLS: Record<QueueJobName, string> = {
  email: env.SQS_EMAIL_QUEUE_URL,
  notification: env.SQS_NOTIFICATION_QUEUE_URL,
  analytics: env.SQS_ANALYTICS_QUEUE_URL,
  export: env.SQS_EXPORT_QUEUE_URL,
};

export async function enqueueJob<T extends QueueJobName>(
  queue: T,
  jobName: string,
  data: QueueMessage[T],
): Promise<void> {
  const queueUrl = QUEUE_URLS[queue];
  if (!queueUrl) return;

  await getSqsClient().send(
    new SendMessageCommand({
      QueueUrl: queueUrl,
      MessageBody: JSON.stringify({ jobName, data }),
    }),
  );
}

export const emailQueue = {
  add: (jobName: string, data: QueueMessage['email']) => enqueueJob('email', jobName, data),
};

export const notificationQueue = {
  add: (jobName: string, data: QueueMessage['notification']) =>
    enqueueJob('notification', jobName, data),
};

export const analyticsQueue = {
  add: (jobName: string, data: QueueMessage['analytics']) => enqueueJob('analytics', jobName, data),
};

export const exportQueue = {
  add: (jobName: string, data: QueueMessage['export']) => enqueueJob('export', jobName, data),
};
