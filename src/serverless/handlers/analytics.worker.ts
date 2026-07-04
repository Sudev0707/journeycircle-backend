import { createSqsHandler } from '../lambda-context.js';
import { processAnalyticsJob } from '../../workers/analytics.processor.js';
import type { AnalyticsJobData } from '../../types/queue.types.js';

export const handler = createSqsHandler<AnalyticsJobData>(processAnalyticsJob, 'analyticsWorker');
