import 'dotenv/config';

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

const ALLOWED_NODE_ENVS = ['development', 'staging', 'production', 'test'] as const;

function getRequired(key: string): string {
  const value = process.env[key];
  if (value === undefined || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value.trim();
}

function getOptional(key: string): string | undefined {
  const value = process.env[key];
  if (value === undefined || value.trim() === '') {
    return undefined;
  }
  return value.trim();
}

function getNumber(key: string, fallback: number): number {
  const raw = process.env[key];
  if (raw === undefined || raw.trim() === '') {
    return fallback;
  }
  const parsed = Number(raw);
  if (Number.isNaN(parsed)) {
    throw new Error(`Invalid numeric environment variable ${key}: ${raw}`);
  }
  return parsed;
}

function getBool(key: string, fallback: boolean): boolean {
  const raw = process.env[key];
  if (raw === undefined || raw.trim() === '') {
    return fallback;
  }
  return raw === 'true' || raw === '1';
}

function getNodeEnv(): Env['NODE_ENV'] {
  const raw = process.env.NODE_ENV ?? 'development';
  if (!ALLOWED_NODE_ENVS.includes(raw as Env['NODE_ENV'])) {
    throw new Error(
      `Invalid NODE_ENV: ${raw}. Must be one of: ${ALLOWED_NODE_ENVS.join(', ')}`,
    );
  }
  return raw as Env['NODE_ENV'];
}

function validateJwtSecret(secret: string): void {
  if (secret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters');
  }
}

function validateMongoUri(uri: string): void {
  if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
    throw new Error('MONGODB_URI must start with mongodb:// or mongodb+srv://');
  }
}

function validateHttpUrl(key: string, url: string): void {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`Invalid URL for environment variable ${key}`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`${key} must use http:// or https://`);
  }
}

const jwtSecret = getRequired('JWT_SECRET');
validateJwtSecret(jwtSecret);

const mongodbUri = getRequired('MONGODB_URI');
validateMongoUri(mongodbUri);

const upstashRedisRestUrl = getRequired('UPSTASH_REDIS_REST_URL');
validateHttpUrl('UPSTASH_REDIS_REST_URL', upstashRedisRestUrl);

const upstashRedisRestToken = getRequired('UPSTASH_REDIS_REST_TOKEN');

export const env: Env = {
  NODE_ENV: getNodeEnv(),
  PORT: getNumber('PORT', 3000),
  APP_NAME: process.env.APP_NAME?.trim() || 'naviroute',
  APP_VERSION: process.env.APP_VERSION?.trim() || '0.1.0',
  API_BASE_URL: getOptional('API_BASE_URL'),
  WS_BASE_URL: getOptional('WS_BASE_URL'),
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: getNumber('JWT_EXPIRES_IN', 3600),
  JWT_REFRESH_EXPIRES_IN: getNumber('JWT_REFRESH_EXPIRES_IN', 2592000),
  JWT_ISSUER: process.env.JWT_ISSUER?.trim() || 'naviroute-api',
  JWT_AUDIENCE: process.env.JWT_AUDIENCE?.trim() || 'naviroute-app',
  MONGODB_URI: mongodbUri,
  MONGODB_DATABASE: process.env.MONGODB_DATABASE?.trim() || 'naviroute',
  MONGODB_POOL_SIZE: getNumber('MONGODB_POOL_SIZE', 10),
  UPSTASH_REDIS_REST_URL: upstashRedisRestUrl,
  UPSTASH_REDIS_REST_TOKEN: upstashRedisRestToken,
  AWS_REGION: process.env.AWS_REGION?.trim() || 'ap-south-1',
  SQS_EMAIL_QUEUE_URL: getOptional('SQS_EMAIL_QUEUE_URL') ?? '',
  SQS_NOTIFICATION_QUEUE_URL: getOptional('SQS_NOTIFICATION_QUEUE_URL') ?? '',
  SQS_ANALYTICS_QUEUE_URL: getOptional('SQS_ANALYTICS_QUEUE_URL') ?? '',
  SQS_EXPORT_QUEUE_URL: getOptional('SQS_EXPORT_QUEUE_URL') ?? '',
  S3_BUCKET_NAME: getOptional('S3_BUCKET_NAME') ?? '',
  S3_EXPORTS_PREFIX: process.env.S3_EXPORTS_PREFIX?.trim() || 'exports/',
  RATE_LIMIT_WINDOW_MS: getNumber('RATE_LIMIT_WINDOW_MS', 60000),
  RATE_LIMIT_MAX_REQUESTS: getNumber('RATE_LIMIT_MAX_REQUESTS', 100),
  CORS_ORIGINS: process.env.CORS_ORIGINS?.trim() || 'http://localhost:8081',
  LOG_LEVEL: process.env.LOG_LEVEL?.trim() || 'info',
  LOG_FORMAT: process.env.LOG_FORMAT?.trim() || 'json',
  SENTRY_DSN: getOptional('SENTRY_DSN'),
  BCRYPT_ROUNDS: getNumber('BCRYPT_ROUNDS', 12),
  OTP_EXPIRY_SECONDS: getNumber('OTP_EXPIRY_SECONDS', 300),
  OTP_MAX_ATTEMPTS: getNumber('OTP_MAX_ATTEMPTS', 3),
  PASSWORD_MIN_LENGTH: getNumber('PASSWORD_MIN_LENGTH', 8),
  ENABLE_OFFLINE_SYNC: getBool('ENABLE_OFFLINE_SYNC', true),
  ENABLE_EXPORT_GPX: getBool('ENABLE_EXPORT_GPX', true),
  ENABLE_EXPORT_PDF: getBool('ENABLE_EXPORT_PDF', true),
  ENABLE_GROUPS: getBool('ENABLE_GROUPS', true),
  ENABLE_ANALYTICS: getBool('ENABLE_ANALYTICS', true),
  LAMBDA_MEMORY_SIZE: getNumber('LAMBDA_MEMORY_SIZE', 512),
  LAMBDA_TIMEOUT: getNumber('LAMBDA_TIMEOUT', 30),
};
