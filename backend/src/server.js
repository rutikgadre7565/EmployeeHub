import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { ensureStorageDirectories } from './config/storage.js';
import { createApp } from './app.js';
import { logger } from './utils/logger.js';

async function startServer() {
  await ensureStorageDirectories();

  try {
    await prisma.$connect();
    logger.info('Connected to PostgreSQL database.');
  } catch (error) {
    logger.warn(
      { err: error.message },
      'PostgreSQL is not reachable yet. Check DATABASE_URL in backend/.env and ensure employeehub_db exists.'
    );
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(
      `EmployeeHub backend listening on http://localhost:${env.PORT}${env.API_PREFIX} (${env.NODE_ENV})`
    );
  });

  const shutdown = async (signal) => {
    logger.info(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((error) => {
  logger.fatal({ err: error }, 'Failed to start EmployeeHub backend.');
  process.exit(1);
});
