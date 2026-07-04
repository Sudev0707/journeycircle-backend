import type { NotificationType } from '../config/constants.js';

export interface INotification {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
}

export const NotificationModel = {
  modelName: 'Notification',
  indexes: [{ userId: 1, createdAt: -1 }],
} as const;
