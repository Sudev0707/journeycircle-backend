import { createSqsHandler } from '../lambda-context.js';
import { processEmailJob } from '../../workers/email.processor.js';
import type { EmailJobData } from '../../types/queue.types.js';

export const handler = createSqsHandler<EmailJobData>(processEmailJob, 'emailWorker');
