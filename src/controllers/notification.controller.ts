import type { Request, Response } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { sendSuccess } from '../lib/response.js';
import { notificationService } from '../services/notification/notification.service.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';
import { constants } from '../config/constants.js';
import { paramId } from '../utils/paramId.js';

const getUserId = (req: Request): string => req.user!.id;

export const list = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = parsePagination(req.query, constants.DEFAULT_PAGE_LIMIT, constants.MAX_PAGE_LIMIT);
  const result = await notificationService.list(getUserId(req), page, limit);
  void skip;
  sendSuccess(res, result, { pagination: buildPaginationMeta(0, page, limit) });
});

export const markRead = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await notificationService.markRead(getUserId(req), paramId(req, 'id')));
});

export const markAllRead = asyncHandler(async (req: Request, res: Response) => {
  await notificationService.markAllRead(getUserId(req));
  sendSuccess(res, undefined, { message: 'All notifications marked read' });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await notificationService.delete(getUserId(req), paramId(req, 'id'));
  sendSuccess(res, undefined, { message: 'Notification deleted' });
});
