import type { JwtPayload } from '../../types/auth.types.js';

export const jwtService = {
  signAccess: (_payload: Omit<JwtPayload, 'iat' | 'exp'>): string => '',
  signRefresh: (_payload: Omit<JwtPayload, 'iat' | 'exp'>): string => '',
  verify: (_token: string): JwtPayload => { throw new Error('Not implemented'); },
  blacklist: async (_jti: string, _expiresInSeconds: number) => { /* Redis */ },
  isBlacklisted: async (_jti: string): Promise<boolean> => false,
};
