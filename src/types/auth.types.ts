import type { ApiResponse } from '../lib/response.js';

export type { ApiResponse };

export interface JwtPayload {
  sub: string;
  email: string;
  jti: string;
  iat?: number;
  exp?: number;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
}
