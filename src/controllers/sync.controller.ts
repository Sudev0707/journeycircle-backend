import type { Request, Response } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { sendSuccess } from '../lib/response.js';
import { offlineSyncService } from '../services/sync/offlineSync.service.js';
import { env } from '../config/env.js';
import { paramId } from '../utils/paramId.js';

const getUserId = (req: Request): string => req.user!.id;

export const syncTrips = asyncHandler(async (req: Request, res: Response) => {
  if (!env.ENABLE_OFFLINE_SYNC) {
    sendSuccess(res, { synced: 0 }, { message: 'Offline sync disabled' });
    return;
  }
  const result = await offlineSyncService.syncTrips(getUserId(req), req.body.trips);
  sendSuccess(res, result);
});

export const syncWaypoints = asyncHandler(async (req: Request, res: Response) => {
  const result = await offlineSyncService.syncWaypoints(getUserId(req), paramId(req, 'tripId'), req.body.waypoints);
  sendSuccess(res, result);
});
