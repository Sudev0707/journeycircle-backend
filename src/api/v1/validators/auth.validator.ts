import { z } from 'zod';
import { env } from '../../../config/env.js';

export const registerSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(env.PASSWORD_MIN_LENGTH),
  display_name: z.string().trim().min(1),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export const logoutSchema = z.object({
  refreshToken: z.string().min(1),
});

/** Auth request validators — implement with Zod (see backend-instruction.md) */
export const verifyOtpSchema = {};
export const oauthSchema = {};
export const forgotPasswordSchema = {};
export const resetPasswordSchema = {};
