import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AuthError, ConflictError } from '../../lib/errors/index.js';
import { User, type IUser } from '../../models/user/User.model.js';
import { jwtService } from './jwt.service.js';

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function toPublicUser(user: IUser) {
  const { password_hash: _passwordHash, ...publicUser } = user.toObject();
  return publicUser;
}

function issueTokenPair(sub: string, email: string) {
  return {
    accessToken: jwtService.signAccess({ sub, email }),
    refreshToken: jwtService.signRefresh({ sub, email }),
  };
}

function decodeTokenClaims(
  token: string,
): { jti: string; exp?: number; type?: string } | null {
  const decoded = jwt.decode(token);
  if (typeof decoded !== 'object' || decoded === null) return null;

  const { jti, exp, type } = decoded as {
    jti?: unknown;
    exp?: unknown;
    type?: unknown;
  };

  if (typeof jti !== 'string') return null;

  return {
    jti,
    exp: typeof exp === 'number' ? exp : undefined,
    type: typeof type === 'string' ? type : undefined,
  };
}

async function register(
  email: string,
  password: string,
  displayName: string,
) {
  const normalizedEmail = normalizeEmail(email);

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ConflictError('Email already registered');
  }

  const password_hash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);

  const user = await User.create({
    email: normalizedEmail,
    password_hash,
    display_name: displayName.trim(),
  });

  return toPublicUser(user);
}

async function login(email: string, password: string) {
  const normalizedEmail = normalizeEmail(email);

  const user = await User.findOne({ email: normalizedEmail }).select('+password_hash');
  if (!user?.password_hash) {
    throw new AuthError('Invalid email or password');
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatches) {
    throw new AuthError('Invalid email or password');
  }

  const sub = user._id.toString();
  const tokens = issueTokenPair(sub, user.email);

  return {
    user: toPublicUser(user),
    ...tokens,
  };
}

async function refresh(refreshToken: string) {
  let payload;
  try {
    payload = jwtService.verifyRefresh(refreshToken);
  } catch {
    throw new AuthError('Invalid refresh token');
  }

  if (await jwtService.isBlacklisted(payload.jti)) {
    throw new AuthError('Invalid refresh token');
  }

  await jwtService.blacklist(
    payload.jti,
    jwtService.remainingTtlSeconds(payload.exp, env.JWT_REFRESH_EXPIRES_IN),
  );

  return issueTokenPair(payload.sub, payload.email);
}

async function logout(accessToken: string, refreshToken: string) {
  const tokens = [accessToken, refreshToken];

  await Promise.all(
    tokens.map(async (token) => {
      const claims = decodeTokenClaims(token);
      if (!claims) return;

      const fallbackTtl =
        claims.type === 'refresh' ? env.JWT_REFRESH_EXPIRES_IN : env.JWT_EXPIRES_IN;

      await jwtService.blacklist(
        claims.jti,
        jwtService.remainingTtlSeconds(claims.exp, fallbackTtl),
      );
    }),
  );
}

export const authService = {
  register,
  login,
  refresh,
  logout,
  verifyOtp: async () => { throw new Error('Not implemented'); },
  resendOtp: async () => { throw new Error('Not implemented'); },
  forgotPassword: async () => { throw new Error('Not implemented'); },
  resetPassword: async () => { throw new Error('Not implemented'); },
  googleLogin: async () => { throw new Error('Not implemented'); },
  appleLogin: async () => { throw new Error('Not implemented'); },
};
