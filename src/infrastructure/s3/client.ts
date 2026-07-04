import { S3Client } from '@aws-sdk/client-s3';
import { env } from '../../config/env.js';

let s3Client: S3Client | null = null;

export function getS3Client(): S3Client {
  if (!s3Client) {
    s3Client = new S3Client({ region: env.AWS_REGION });
  }
  return s3Client;
}

export const s3Paths = {
  export: (userId: string, tripId: string, format: string) =>
    `${env.S3_EXPORTS_PREFIX}${userId}/${tripId}.${format}`,
} as const;
