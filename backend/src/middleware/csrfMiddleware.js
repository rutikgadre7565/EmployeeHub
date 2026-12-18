import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { AppError } from '../errors/AppError.js';
import { generateOpaqueToken } from '../utils/crypto.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function getCsrfCookieOptions() {
  return {
    httpOnly: false,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  };
}

export function issueCsrfCookie(res) {
  const token = generateOpaqueToken(24);
  res.cookie(env.CSRF_COOKIE_NAME, token, getCsrfCookieOptions());
  return token;
}

export function csrfProtection(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  // Enforce CSRF token validation whenever a session cookie is present
  const hasSessionCookie = Boolean(req.cookies?.[env.COOKIE_NAME]);
  if (!hasSessionCookie) {
    return next();
  }

  const cookieToken = req.cookies?.[env.CSRF_COOKIE_NAME];
  const headerToken = req.get('x-csrf-token');

  if (!cookieToken || !headerToken) {
    return next(new AppError('Missing CSRF verification token.', 403, 'CSRF_TOKEN_MISSING'));
  }

  const cookieBuf = Buffer.from(cookieToken);
  const headerBuf = Buffer.from(headerToken);

  if (
    cookieBuf.length !== headerBuf.length ||
    !crypto.timingSafeEqual(cookieBuf, headerBuf)
  ) {
    return next(new AppError('Invalid CSRF verification token.', 403, 'CSRF_TOKEN_INVALID'));
  }

  return next();
}
