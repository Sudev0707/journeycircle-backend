export interface FargateEnv {
  NODE_ENV: 'development' | 'staging' | 'production' | 'test';
  WS_PORT: number;
  UPSTASH_REDIS_URL: string;
  FARGATE_MIN_TASKS: number;
  FARGATE_MAX_TASKS: number;
}

export const fargateEnv: FargateEnv = {
  NODE_ENV: (process.env.NODE_ENV as FargateEnv['NODE_ENV']) ?? 'development',
  WS_PORT: Number(process.env.WS_PORT ?? process.env.PORT ?? 3001),
  UPSTASH_REDIS_URL: process.env.UPSTASH_REDIS_URL ?? 'redis://localhost:6379',
  FARGATE_MIN_TASKS: Number(process.env.FARGATE_MIN_TASKS ?? 1),
  FARGATE_MAX_TASKS: Number(process.env.FARGATE_MAX_TASKS ?? 10),
};
