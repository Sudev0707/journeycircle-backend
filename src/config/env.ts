export interface Env {
  NODE_ENV: 'development' | 'staging' | 'production' | 'test';
  PORT: number;
  APP_NAME: string;
  APP_VERSION: string;
  API_BASE_URL?: string;
  WS_BASE_URL?: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: number;
  JWT_REFRESH_EXPIRES_IN: number;
  JWT_ISSUER: string;
  JWT_AUDIENCE: string;
  MONGODB_URI: string;
  MONGODB_DATABASE: string;
  MONGODB_POOL_SIZE: number;
  UPSTASH_REDIS_REST_URL: string;
  UPSTASH_REDIS_REST_TOKEN: string;
  AWS_REGION: string;
  SQS_EMAIL_QUEUE_URL: string;
  SQS_NOTIFICATION_QUEUE_URL: string;
  SQS_ANALYTICS_QUEUE_URL: string;
  SQS_EXPORT_QUEUE_URL: string;
  S3_BUCKET_NAME: string;
  S3_EXPORTS_PREFIX: string;
  RATE_LIMIT_WINDOW_MS: number;
  RATE_LIMIT_MAX_REQUESTS: number;
  CORS_ORIGINS: string;
  LOG_LEVEL: string;
  LOG_FORMAT: string;
  SENTRY_DSN?: string;
  BCRYPT_ROUNDS: number;
  OTP_EXPIRY_SECONDS: number;
  OTP_MAX_ATTEMPTS: number;
  PASSWORD_MIN_LENGTH: number;
  ENABLE_OFFLINE_SYNC: boolean;
  ENABLE_EXPORT_GPX: boolean;
  ENABLE_EXPORT_PDF: boolean;
  ENABLE_GROUPS: boolean;
  ENABLE_ANALYTICS: boolean;
  LAMBDA_MEMORY_SIZE: number;
  LAMBDA_TIMEOUT: number;
}

function getEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function getBool(key: string, fallback: boolean): boolean {
  const raw = process.env[key];
  if (raw === undefined) return fallback;
  return raw === 'true' || raw === '1';
}

export const env: Env = {
  NODE_ENV: (process.env.NODE_ENV as Env['NODE_ENV']) ?? 'development',
  PORT: Number(process.env.PORT ?? 3000),
  APP_NAME: process.env.APP_NAME ?? 'JourneyCircle',
  APP_VERSION: process.env.APP_VERSION ?? '0.1.0',
  API_BASE_URL: process.env.API_BASE_URL,
  WS_BASE_URL: process.env.WS_BASE_URL,
  JWT_SECRET: getEnv('JWT_SECRET', 'dev-only-change-me-32-chars-min!!'),
  JWT_EXPIRES_IN: Number(process.env.JWT_EXPIRES_IN ?? 3600),
  JWT_REFRESH_EXPIRES_IN: Number(process.env.JWT_REFRESH_EXPIRES_IN ?? 2592000),
  JWT_ISSUER: process.env.JWT_ISSUER ?? 'journeycircle-api',
  JWT_AUDIENCE: process.env.JWT_AUDIENCE ?? 'journeycircle-app',
  MONGODB_URI: getEnv('MONGODB_URI', 'mongodb://localhost:27017/journeycircle'),
  MONGODB_DATABASE: process.env.MONGODB_DATABASE ?? 'journeycircle',
  MONGODB_POOL_SIZE: Number(process.env.MONGODB_POOL_SIZE ?? 10),
  UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL ?? 'http://localhost:8079',
  UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN ?? 'dev-token',
  AWS_REGION: process.env.AWS_REGION ?? 'ap-south-1',
  SQS_EMAIL_QUEUE_URL: process.env.SQS_EMAIL_QUEUE_URL ?? '',
  SQS_NOTIFICATION_QUEUE_URL: process.env.SQS_NOTIFICATION_QUEUE_URL ?? '',
  SQS_ANALYTICS_QUEUE_URL: process.env.SQS_ANALYTICS_QUEUE_URL ?? '',
  SQS_EXPORT_QUEUE_URL: process.env.SQS_EXPORT_QUEUE_URL ?? '',
  S3_BUCKET_NAME: process.env.S3_BUCKET_NAME ?? 'journeycircle-uploads',
  S3_EXPORTS_PREFIX: process.env.S3_EXPORTS_PREFIX ?? 'exports/',
  RATE_LIMIT_WINDOW_MS: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60000),
  RATE_LIMIT_MAX_REQUESTS: Number(process.env.RATE_LIMIT_MAX_REQUESTS ?? 100),
  CORS_ORIGINS: process.env.CORS_ORIGINS ?? 'http://localhost:8081',
  LOG_LEVEL: process.env.LOG_LEVEL ?? 'info',
  LOG_FORMAT: process.env.LOG_FORMAT ?? 'json',
  SENTRY_DSN: process.env.SENTRY_DSN,
  BCRYPT_ROUNDS: Number(process.env.BCRYPT_ROUNDS ?? 12),
  OTP_EXPIRY_SECONDS: Number(process.env.OTP_EXPIRY_SECONDS ?? 300),
  OTP_MAX_ATTEMPTS: Number(process.env.OTP_MAX_ATTEMPTS ?? 3),
  PASSWORD_MIN_LENGTH: Number(process.env.PASSWORD_MIN_LENGTH ?? 8),
  ENABLE_OFFLINE_SYNC: getBool('ENABLE_OFFLINE_SYNC', true),
  ENABLE_EXPORT_GPX: getBool('ENABLE_EXPORT_GPX', true),
  ENABLE_EXPORT_PDF: getBool('ENABLE_EXPORT_PDF', true),
  ENABLE_GROUPS: getBool('ENABLE_GROUPS', true),
  ENABLE_ANALYTICS: getBool('ENABLE_ANALYTICS', true),
  LAMBDA_MEMORY_SIZE: Number(process.env.LAMBDA_MEMORY_SIZE ?? 512),
  LAMBDA_TIMEOUT: Number(process.env.LAMBDA_TIMEOUT ?? 30),
};
