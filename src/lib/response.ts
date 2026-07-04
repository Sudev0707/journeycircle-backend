import type { Response } from 'express';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export function sendSuccess<T>(
  res: Response,
  data?: T,
  options?: { message?: string; statusCode?: number; pagination?: ApiResponse['pagination'] },
): Response {
  const body: ApiResponse<T> = { success: true };
  if (options?.message) body.message = options.message;
  if (data !== undefined) body.data = data;
  if (options?.pagination) body.pagination = options.pagination;
  return res.status(options?.statusCode ?? 200).json(body);
}

export function sendError(
  res: Response,
  statusCode: number,
  error: string,
  message?: string,
): Response {
  const body: ApiResponse = { success: false, error };
  if (message) body.message = message;
  return res.status(statusCode).json(body);
}
