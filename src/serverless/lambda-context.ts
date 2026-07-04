import type { SQSBatchResponse, SQSEvent, SQSHandler } from 'aws-lambda';
import type { SqsJobPayload } from '../types/queue.types.js';
import { connectDatabase } from '../infrastructure/database/connection.js';
import { logger } from '../lib/logger/index.js';

let initialized = false;

export async function ensureLambdaContext(): Promise<void> {
  if (!initialized) {
    await connectDatabase();
    initialized = true;
  }
}

export function createSqsHandler<T>(
  processor: (data: T) => Promise<void>,
  workerName: string,
): SQSHandler {
  return async (event: SQSEvent): Promise<SQSBatchResponse> => {
    await ensureLambdaContext();
    const batchItemFailures: SQSBatchResponse['batchItemFailures'] = [];

    for (const record of event.Records) {
      try {
        const payload = JSON.parse(record.body) as SqsJobPayload<T>;
        await processor(payload.data);
      } catch (error) {
        logger.error(`${workerName} failed`, {
          messageId: record.messageId,
          error: String(error),
        });
        batchItemFailures.push({ itemIdentifier: record.messageId });
      }
    }

    return { batchItemFailures };
  };
}
