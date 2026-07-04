import type { EmailJobData } from '../types/queue.types.js';

export async function processEmailJob(data: EmailJobData): Promise<void> {
  void data;
  /* SendGrid — OTP, invitations, welcome emails */
}
