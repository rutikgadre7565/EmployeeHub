import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { AppError } from '../errors/AppError.js';
import { asyncHandler } from '../errors/asyncHandler.js';
import { hashToken } from '../utils/crypto.js';

export const authenticate = asyncHandler(async (req, _res, next) => {
  const rawSessionToken = req.cookies?.[env.COOKIE_NAME];

  if (!rawSessionToken) {
    throw new AppError('Authentication required.', 401, 'UNAUTHENTICATED');
  }

  const tokenHash = hashToken(rawSessionToken);

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          role: true,
          employee: {
            select: {
              id: true,
              employeeCode: true,
              fullName: true,
            },
          },
        },
      },
    },
  });

  if (!session || session.revokedAt || session.expiresAt <= new Date()) {
    throw new AppError('Session expired or invalid. Please log in again.', 401, 'SESSION_INVALID');
  }

  if (!session.user.isActive) {
    throw new AppError('Your account is inactive.', 403, 'ACCOUNT_INACTIVE');
  }

  await prisma.session.update({
    where: { id: session.id },
    data: { lastActivityAt: new Date() },
  });

  req.sessionId = session.id;
  req.user = {
    id: session.user.id,
    email: session.user.email,
    role: session.user.role.name,
    employee: session.user.employee,
  };

  next();
});

export function authorizeRoles(...allowedRoles) {
  return function rbacMiddleware(req, _res, next) {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401, 'UNAUTHENTICATED'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          'You do not have permission to perform this action.',
          403,
          'FORBIDDEN'
        )
      );
    }
    return next();
  };
}
