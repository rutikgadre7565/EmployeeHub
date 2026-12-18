import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../errors/asyncHandler.js';
import authRoutes from '../modules/auth/auth.routes.js';

const router = Router();

router.get(
  '/health',
  asyncHandler(async (_req, res) => {
    let dbStatus = 'disconnected';
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbStatus = 'connected';
    } catch {
      dbStatus = 'disconnected';
    }

    const isHealthy = dbStatus === 'connected';
    res.status(isHealthy ? 200 : 503).json({
      success: isHealthy,
      status: isHealthy ? 'ok' : 'degraded',
      service: 'EmployeeHub API',
      timestamp: new Date().toISOString(),
      database: dbStatus,
    });
  })
);

router.use('/auth', authRoutes);

export default router;
