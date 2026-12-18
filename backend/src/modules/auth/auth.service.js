import { AuditOutcome } from '@prisma/client';
import { env } from '../../config/env.js';
import { prisma } from '../../config/prisma.js';
import { providers } from '../../config/providers.js';
import { generateOpaqueToken, hashToken } from '../../utils/crypto.js';

export class AuthService {
  async login({ email, password, ipAddress, userAgent }) {
    try {
      const result = await providers.auth.authenticate({ email, password });

      const rawToken = generateOpaqueToken(32);
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + env.SESSION_TTL_HOURS * 60 * 60 * 1000);

      await prisma.$transaction([
        prisma.session.create({
          data: {
            userId: result.user.id,
            tokenHash,
            ipAddress: ipAddress || null,
            userAgent: userAgent || null,
            expiresAt,
          },
        }),
        prisma.auditLog.create({
          data: {
            userId: result.user.id,
            action: 'AUTH_LOGIN',
            entityType: 'Session',
            outcome: AuditOutcome.SUCCESS,
            ipAddress: ipAddress || null,
            userAgent: userAgent || null,
            metadata: { provider: providers.auth.name },
          },
        }),
      ]);

      return {
        user: result.user,
        rawSessionToken: rawToken,
        expiresAt,
      };
    } catch (error) {
      // Best-effort audit record for failed login without exposing credentials
      try {
        await prisma.auditLog.create({
          data: {
            userId: error.details?.userId || null,
            action: 'AUTH_LOGIN',
            entityType: 'User',
            outcome: AuditOutcome.FAILURE,
            ipAddress: ipAddress || null,
            userAgent: userAgent || null,
            metadata: {
              reason: error.code || 'LOGIN_FAILED',
              email: email.trim().toLowerCase(),
            },
          },
        });
      } catch {
        // Ignore audit write failure if database is unavailable
      }
      throw error;
    }
  }

  async logout({ sessionId, userId, ipAddress, userAgent }) {
    await prisma.$transaction([
      prisma.session.update({
        where: { id: sessionId },
        data: { revokedAt: new Date() },
      }),
      prisma.auditLog.create({
        data: {
          userId,
          action: 'AUTH_LOGOUT',
          entityType: 'Session',
          entityId: sessionId,
          outcome: AuditOutcome.SUCCESS,
          ipAddress: ipAddress || null,
          userAgent: userAgent || null,
        },
      }),
    ]);
  }

  async revokeAllUserSessions({ userId, ipAddress, userAgent }) {
    const result = await prisma.$transaction([
      prisma.session.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
      prisma.auditLog.create({
        data: {
          userId,
          action: 'AUTH_REVOKE_ALL_SESSIONS',
          entityType: 'User',
          entityId: userId,
          outcome: AuditOutcome.SUCCESS,
          ipAddress: ipAddress || null,
          userAgent: userAgent || null,
        },
      }),
    ]);

    return { revokedCount: result[0].count };
  }
}

export const authService = new AuthService();
