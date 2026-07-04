export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  templateId?: string;
  dynamicData?: Record<string, unknown>;
}

export async function sendEmail(payload: EmailPayload): Promise<void> {
  void payload;
  throw new Error('SendGrid client not configured');
}
