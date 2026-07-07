import type { Request, Response } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { NotFoundError } from '../lib/errors/index.js';
import { sendSuccess } from '../lib/response.js';
import { User } from '../models/user/User.model.js';
import { userService } from '../services/user/user.service.js';

const getUserId = (req: Request): string => req.user!.id;

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(getUserId(req));
  if (!user) {
    throw new NotFoundError('User not found');
  }
  sendSuccess(res, user);
});

export const updateMe = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await userService.updateProfile(getUserId(req), req.body));
});

export const updatePassword = asyncHandler(async (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  await userService.updatePassword(getUserId(req), currentPassword, newPassword);
  sendSuccess(res, undefined, { message: 'Password updated' });
});

export const updateSettings = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await userService.updateSettings(getUserId(req), req.body));
});

export const getStats = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await userService.getStats(getUserId(req)));
});

export const deleteAccount = asyncHandler(async (req: Request, res: Response) => {
  await userService.deleteAccount(getUserId(req));
  sendSuccess(res, undefined, { message: 'Account deleted' });
});
