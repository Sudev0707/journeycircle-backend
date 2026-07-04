import type { Request, Response } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { sendSuccess } from '../lib/response.js';
import { partnerService } from '../services/partner/partner.service.js';
import { invitationService } from '../services/partner/invitation.service.js';
import { constants } from '../config/constants.js';
import { paramId } from '../utils/paramId.js';

const getUserId = (req: Request): string => req.user!.id;

export const invite = asyncHandler(async (req: Request, res: Response) => {
  const result = await invitationService.send(getUserId(req), req.body.email, req.body.message);
  sendSuccess(res, result, { statusCode: 201 });
});

export const listInvitations = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await invitationService.listPending(getUserId(req)));
});

export const accept = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await partnerService.accept(getUserId(req), paramId(req, 'id')));
});

export const reject = asyncHandler(async (req: Request, res: Response) => {
  await partnerService.reject(getUserId(req), paramId(req, 'id'));
  sendSuccess(res, undefined, { message: 'Request rejected' });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await partnerService.remove(getUserId(req), paramId(req, 'id'));
  sendSuccess(res, undefined, { message: 'Partner removed' });
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await partnerService.list(getUserId(req), req.query.status as string));
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await partnerService.getById(getUserId(req), paramId(req, 'id')));
});

export const toggleShare = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await partnerService.toggleShare(getUserId(req), paramId(req, 'id'), req.body));
});

export const nearby = asyncHandler(async (req: Request, res: Response) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const radiusKm = Number(req.query.radiusKm) || constants.NEARBY_PARTNERS_DEFAULT_KM;
  sendSuccess(res, await partnerService.nearby(getUserId(req), lat, lng, radiusKm));
});
