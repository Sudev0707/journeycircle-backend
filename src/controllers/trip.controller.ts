import type { Request, Response } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { sendSuccess } from '../lib/response.js';
import { tripService } from '../services/trip/trip.service.js';
import { paramId } from '../utils/paramId.js';

const getUserId = (req: Request): string => req.user!.id;

export const startTrip = asyncHandler(async (req: Request, res: Response) => {
  const trip = await tripService.start(getUserId(req), req.body.transportType);
  sendSuccess(res, trip, { statusCode: 201 });
});

export const addWaypoints = asyncHandler(async (req: Request, res: Response) => {
  const result = await tripService.addWaypoints(paramId(req, 'id'), getUserId(req), req.body.waypoints);
  sendSuccess(res, result);
});

export const pauseTrip = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await tripService.pause(paramId(req, 'id'), getUserId(req)));
});

export const resumeTrip = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await tripService.resume(paramId(req, 'id'), getUserId(req)));
});

export const endTrip = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await tripService.end(paramId(req, 'id'), getUserId(req)));
});

export const listTrips = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await tripService.list(getUserId(req), req.query));
});

export const getTrip = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await tripService.getById(paramId(req, 'id'), getUserId(req)));
});

export const updateTrip = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await tripService.update(paramId(req, 'id'), getUserId(req), req.body));
});

export const deleteTrip = asyncHandler(async (req: Request, res: Response) => {
  await tripService.delete(paramId(req, 'id'), getUserId(req));
  sendSuccess(res, undefined, { message: 'Trip deleted' });
});

export const toggleFavorite = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await tripService.toggleFavorite(paramId(req, 'id'), getUserId(req)));
});

export const shareWithPartner = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await tripService.shareWithPartner(paramId(req, 'id'), getUserId(req), req.body.partnerId));
});

export const shareWithGroup = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await tripService.shareWithGroup(paramId(req, 'id'), getUserId(req), req.body.groupId));
});

export const removeShare = asyncHandler(async (req: Request, res: Response) => {
  await tripService.removeShare(paramId(req, 'id'), getUserId(req), paramId(req, 'shareId'));
  sendSuccess(res, undefined, { message: 'Share removed' });
});
