import { Router } from 'express';
import * as authController from '../../../controllers/auth.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { authRateLimiter } from '../../middlewares/rateLimit.middleware.js';
import * as schemas from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authRateLimiter, validate(schemas.registerSchema), authController.register);
router.post('/verify-otp', authRateLimiter, authController.verifyOtp);
router.post('/resend-otp', authRateLimiter, authController.resendOtp);
router.post('/login', authRateLimiter, validate(schemas.loginSchema), authController.login);
router.post('/google', authRateLimiter, authController.googleLogin);
router.post('/apple', authRateLimiter, authController.appleLogin);
router.post('/refresh', authRateLimiter, validate(schemas.refreshSchema), authController.refresh);
router.post('/logout', authenticate, validate(schemas.logoutSchema), authController.logout);
router.post('/forgot-password', authRateLimiter, authController.forgotPassword);
router.post('/reset-password', authRateLimiter, authController.resetPassword);

export default router;
