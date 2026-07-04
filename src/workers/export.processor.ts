import type { ExportJobData } from '../types/queue.types.js';

export async function processExportJob(data: ExportJobData): Promise<void> {
  void data;
  /* GPX/PDF generation — writes finished file to S3 */
}
