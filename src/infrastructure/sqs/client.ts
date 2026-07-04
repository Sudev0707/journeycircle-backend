import { SQSClient } from '@aws-sdk/client-sqs';
import { env } from '../../config/env.js';

let sqsClient: SQSClient | null = null;

export function getSqsClient(): SQSClient {
  if (!sqsClient) {
    sqsClient = new SQSClient({ region: env.AWS_REGION });
  }
  return sqsClient;
}
