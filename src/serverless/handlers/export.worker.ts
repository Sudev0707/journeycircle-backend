import { createSqsHandler } from '../lambda-context.js';
import { processExportJob } from '../../workers/export.processor.js';
import type { ExportJobData } from '../../types/queue.types.js';

export const handler = createSqsHandler<ExportJobData>(processExportJob, 'exportWorker');
