import type { Request, Response } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { exportService } from '../services/trip/export.service.js';
import { paramId } from '../utils/paramId.js';

const getUserId = (req: Request): string => req.user!.id;

export const exportGpx = asyncHandler(async (req: Request, res: Response) => {
  const id = paramId(req, 'id');
  const buffer = await exportService.toGpx(id, getUserId(req));
  res.setHeader('Content-Type', 'application/gpx+xml');
  res.setHeader('Content-Disposition', `attachment; filename="trip-${id}.gpx"`);
  res.send(buffer);
});

export const exportPdf = asyncHandler(async (req: Request, res: Response) => {
  const id = paramId(req, 'id');
  const buffer = await exportService.toPdf(id, getUserId(req));
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="trip-${id}.pdf"`);
  res.send(buffer);
});
