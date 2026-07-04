export type QueueJobName = 'email' | 'notification' | 'analytics' | 'export';

export interface EmailJobData {
  to: string;
  subject: string;
  html?: string;
  template?: string;
  templateData?: Record<string, unknown>;
}

export interface NotificationJobData {
  userId: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

export interface AnalyticsJobData {
  userId: string;
  action: 'calculate_streak' | 'update_stats' | 'check_achievements';
  tripId?: string;
}

export interface ExportJobData {
  tripId: string;
  userId: string;
  format: 'gpx' | 'pdf';
}

export interface OfflineSyncJobData {
  userId: string;
  offlineTrips: unknown[];
}

export interface QueueMessage {
  email: EmailJobData;
  notification: NotificationJobData;
  analytics: AnalyticsJobData;
  export: ExportJobData;
}

export interface SqsJobPayload<T = unknown> {
  jobName: string;
  data: T;
}
