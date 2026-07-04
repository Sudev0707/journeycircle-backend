import type { Request, Response } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { sendSuccess } from '../lib/response.js';
import { authService } from '../services/auth/auth.service.js';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.register();
  void req.body;
  sendSuccess(res, result, { statusCode: 201, message: 'OTP sent' });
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

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.login();
  void req.body;
  sendSuccess(res, result);
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.refresh();
  void req.body;
  sendSuccess(res, result);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  await authService.logout();
  void req.body;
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
