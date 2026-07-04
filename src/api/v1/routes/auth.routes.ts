import { Router } from 'express';
import * as authController from '../../../controllers/auth.controller.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { authRateLimiter } from '../../middlewares/rateLimit.middleware.js';
import * as schemas from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authRateLimiter, validate(schemas.registerSchema), authController.register);
router.post('/verify-otp', authRateLimiter, validate(schemas.verifyOtpSchema), authController.verifyOtp);
router.post('/resend-otp', authRateLimiter, validate(schemas.verifyOtpSchema), authController.resendOtp);
router.post('/login', authRateLimiter, validate(schemas.loginSchema), authController.login);
router.post('/google', authRateLimiter, validate(schemas.oauthSchema), authController.googleLogin);
router.post('/apple', authRateLimiter, validate(schemas.oauthSchema), authController.appleLogin);
router.post('/refresh', validate(schemas.refreshSchema), authController.refresh);
router.post('/logout', authController.logout);
router.post('/forgot-password', authRateLimiter, validate(schemas.forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', authRateLimiter, validate(schemas.resetPasswordSchema), authController.resetPassword);

export default router;
