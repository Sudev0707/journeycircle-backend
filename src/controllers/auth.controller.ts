import type { Request, Response } from 'express';
import type { z } from 'zod';
import {
  loginSchema,
  logoutSchema,
  refreshSchema,
  registerSchema,
} from '../api/v1/validators/auth.validator.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import { AuthError, ValidationError } from '../lib/errors/index.js';
import { sendSuccess } from '../lib/response.js';
import { authService } from '../services/auth/auth.service.js';

function parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    const message = result.error.issues[0]?.message ?? 'Validation failed';
    throw new ValidationError(message);
  }
  return result.data;
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, display_name } = parseBody(registerSchema, req.body);
  const result = await authService.register(email, password, display_name);
  sendSuccess(res, result, { statusCode: 201 });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = parseBody(loginSchema, req.body);
  const result = await authService.login(email, password);
  sendSuccess(res, result);
});

export const verifyOtp = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.verifyOtp();
  void req.body;
  sendSuccess(res, result);
});

export const resendOtp = asyncHandler(async (req: Request, res: Response) => {
  await authService.resendOtp();
  void req.body;
  sendSuccess(res, undefined, { message: 'OTP resent' });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = parseBody(refreshSchema, req.body);
  const result = await authService.refresh(refreshToken);
  sendSuccess(res, result);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw new AuthError('Missing or invalid authorization header');
  }

  const accessToken = header.slice(7);
  const { refreshToken } = parseBody(logoutSchema, req.body);
  await authService.logout(accessToken, refreshToken);
  sendSuccess(res, undefined, { message: 'Logged out' });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  await authService.forgotPassword();
  void req.body;
  sendSuccess(res, undefined, { message: 'Reset email sent' });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  await authService.resetPassword();
  void req.body;
  sendSuccess(res, undefined, { message: 'Password reset' });
});

export const googleLogin = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.googleLogin();
  void req.body;
  sendSuccess(res, result);
});

export const appleLogin = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.appleLogin();
  void req.body;
  sendSuccess(res, result);
});
