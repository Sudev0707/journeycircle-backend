export interface PushNotificationPayload {
  userId: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}

export async function sendPushNotification(payload: PushNotificationPayload): Promise<void> {
  void payload;
  throw new Error('Firebase FCM client not configured');
}
