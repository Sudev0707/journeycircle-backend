import type { Request, Response } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { sendSuccess } from '../lib/response.js';
import { analyticsService } from '../services/analytics/analytics.service.js';

const getUserId = (req: Request): string => req.user!.id;

export const summary = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await analyticsService.summary(getUserId(req)));
});

export const weekly = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await analyticsService.weekly(getUserId(req)));
});

export const monthly = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await analyticsService.monthly(getUserId(req)));
});

export const transportMix = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await analyticsService.transportMix(getUserId(req)));
});

export const achievements = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await analyticsService.achievements(getUserId(req)));
});
