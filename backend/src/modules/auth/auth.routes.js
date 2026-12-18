import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddleware.js';
import { authRateLimiter } from '../../middleware/rateLimitMiddleware.js';
import { validateRequest } from '../../middleware/validateMiddleware.js';
import {
  getCsrfToken,
  getCurrentUser,
  login,
  logout,
  revokeAllSessions,
} from './auth.controller.js';
import { loginSchema } from './auth.validation.js';

const router = Router();

router.get('/csrf-token', getCsrfToken);
router.post('/login', authRateLimiter, validateRequest(loginSchema), login);
router.post('/logout', authenticate, logout);
router.post('/revoke-sessions', authenticate, revokeAllSessions);
router.get('/me', authenticate, getCurrentUser);

export default router;
