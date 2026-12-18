import { env } from '../../config/env.js';
import { asyncHandler } from '../../errors/asyncHandler.js';
import { issueCsrfCookie } from '../../middleware/csrfMiddleware.js';
import { authService } from './auth.service.js';

function getSessionCookieOptions(expiresAt) {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  };
}

export const getCsrfToken = asyncHandler(async (_req, res) => {
  const csrfToken = issueCsrfCookie(res);
  res.status(200).json({
    success: true,
    data: { csrfToken },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, rawSessionToken, expiresAt } = await authService.login({
    email,
    password,
    ipAddress: req.ip,
    userAgent: req.get('user-agent'),
  });

  res.cookie(env.COOKIE_NAME, rawSessionToken, getSessionCookieOptions(expiresAt));
  const csrfToken = issueCsrfCookie(res);

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: {
      user,
      csrfToken,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout({
    sessionId: req.sessionId,
    userId: req.user.id,
    ipAddress: req.ip,
    userAgent: req.get('user-agent'),
  });

  res.clearCookie(env.COOKIE_NAME, { path: '/' });
  res.clearCookie(env.CSRF_COOKIE_NAME, { path: '/' });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const revokeAllSessions = asyncHandler(async (req, res) => {
  const result = await authService.revokeAllUserSessions({
    userId: req.user.id,
    ipAddress: req.ip,
    userAgent: req.get('user-agent'),
  });

  res.clearCookie(env.COOKIE_NAME, { path: '/' });
  res.clearCookie(env.CSRF_COOKIE_NAME, { path: '/' });

  res.status(200).json({
    success: true,
    message: 'All active sessions revoked.',
    data: result,
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});
