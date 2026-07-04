import type { Request, Response } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { sendSuccess } from '../lib/response.js';
import { groupService } from '../services/group/group.service.js';
import { paramId } from '../utils/paramId.js';

const getUserId = (req: Request): string => req.user!.id;

export const create = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await groupService.create(getUserId(req), req.body), { statusCode: 201 });
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await groupService.list(getUserId(req)));
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await groupService.getById(getUserId(req), paramId(req, 'id')));
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await groupService.update(getUserId(req), paramId(req, 'id'), req.body));
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await groupService.delete(getUserId(req), paramId(req, 'id'));
  sendSuccess(res, undefined, { message: 'Group deleted' });
});

export const addMember = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await groupService.addMember(getUserId(req), paramId(req, 'id'), req.body.email));
});

export const removeMember = asyncHandler(async (req: Request, res: Response) => {
  await groupService.removeMember(getUserId(req), paramId(req, 'id'), paramId(req, 'userId'));
  sendSuccess(res, undefined, { message: 'Member removed' });
});

export const shareLocation = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await groupService.startLocationShare(getUserId(req), paramId(req, 'id'), req.body.durationSeconds));
});

export const stopSharing = asyncHandler(async (req: Request, res: Response) => {
  await groupService.stopLocationShare(getUserId(req), paramId(req, 'id'));
  sendSuccess(res, undefined, { message: 'Sharing stopped' });
});
