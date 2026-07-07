import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { cacheKeys } from '../../infrastructure/redis/cacheKeys.js';
import { getUpstashRedis } from '../../infrastructure/redis/upstash.client.js';
import type { JwtPayload } from '../../types/auth.types.js';

export type RefreshTokenPayload = JwtPayload & { type: 'refresh' };

type SignTokenInput = {
  sub: string;
  email: string;
  jti?: string;
};

const signOptions = {
  issuer: env.JWT_ISSUER,
  audience: env.JWT_AUDIENCE,
} as const;

function assertJwtPayload(decoded: unknown): JwtPayload {
  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    typeof (decoded as JwtPayload).sub !== 'string' ||
    typeof (decoded as JwtPayload).email !== 'string' ||
    typeof (decoded as JwtPayload).jti !== 'string'
  ) {
    throw new jwt.JsonWebTokenError('Invalid token payload');
  }
  return decoded as JwtPayload;
}

function signAccess(payload: SignTokenInput): string {
  const jti = payload.jti ?? randomUUID();
  return jwt.sign(
    { sub: payload.sub, email: payload.email, jti },
    env.JWT_SECRET,
    { ...signOptions, expiresIn: env.JWT_EXPIRES_IN },
  );
}

function signRefresh(payload: SignTokenInput): string {
  const jti = payload.jti ?? randomUUID();
  return jwt.sign(
    { sub: payload.sub, email: payload.email, jti, type: 'refresh' },
    env.JWT_SECRET,
    { ...signOptions, expiresIn: env.JWT_REFRESH_EXPIRES_IN },
  );
}

function verify(token: string): JwtPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET, signOptions);
  return assertJwtPayload(decoded);
}

function verifyRefresh(token: string): RefreshTokenPayload {
  const payload = verify(token);
  if ((payload as RefreshTokenPayload).type !== 'refresh') {
    throw new jwt.JsonWebTokenError('Invalid token type');
  }
  return payload as RefreshTokenPayload;
}

async function blacklist(jti: string, expiresInSeconds: number): Promise<void> {
  const ttl = Math.max(1, Math.floor(expiresInSeconds));
  await getUpstashRedis().set(cacheKeys.tokenBlacklist(jti), '1', { ex: ttl });
}

async function isBlacklisted(jti: string): Promise<boolean> {
  const value = await getUpstashRedis().get(cacheKeys.tokenBlacklist(jti));
  return value !== null;
}

/** Seconds remaining until token expiry; falls back to access-token TTL if exp is missing. */
function remainingTtlSeconds(exp?: number, fallbackSeconds = env.JWT_EXPIRES_IN): number {
  if (exp === undefined) return fallbackSeconds;
  return Math.max(1, exp - Math.floor(Date.now() / 1000));
}

export const jwtService = {
  signAccess,
  signRefresh,
  verify,
  verifyRefresh,
  blacklist,
  isBlacklisted,
  remainingTtlSeconds,
};
