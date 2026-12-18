import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { loadEnv } from '../src/config/env.js';
import { prisma } from '../src/config/prisma.js';
import { LocalStorageProvider } from '../src/providers/storage/LocalStorageProvider.js';
import { createApp } from '../src/app.js';

describe('EmployeeHub Backend Foundation', () => {
  const app = createApp();
  const tempRoot = path.join(os.tmpdir(), `employeehub-test-${Date.now()}`);

  afterAll(async () => {
    await fs.rm(tempRoot, { recursive: true, force: true });
    vi.restoreAllMocks();
  });

  it('validates required environment variables via loadEnv', () => {
    expect(() => loadEnv({ NODE_ENV: 'test' })).toThrow(/Invalid environment configuration/);
  });

  it('health endpoint returns 200 when database query succeeds', async () => {
    const spy = vi.spyOn(prisma, '$queryRaw').mockResolvedValueOnce([{ '?column?': 1 }]);
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.database).toBe('connected');
    spy.mockRestore();
  });

  it('health endpoint returns 503 when database is unreachable', async () => {
    const spy = vi.spyOn(prisma, '$queryRaw').mockRejectedValueOnce(new Error('Connection refused'));
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
    expect(res.body.database).toBe('disconnected');
    spy.mockRestore();
  });

  it('returns consistent 404 JSON from notFoundMiddleware', async () => {
    const res = await request(app).get('/api/v1/non-existent-endpoint');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: 'Route not found: GET /api/v1/non-existent-endpoint',
      },
    });
  });

  it('validates login input with Zod and returns 422', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'not-an-email',
      password: '',
    });
    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('blocks unauthenticated access to /api/v1/auth/me with 401', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('issues CSRF token cookie and payload', async () => {
    const res = await request(app).get('/api/v1/auth/csrf-token');
    expect(res.status).toBe(200);
    expect(res.body.data.csrfToken).toBeTruthy();
    expect(res.headers['set-cookie']).toBeDefined();
  });

  it('LocalStorageProvider saves files safely and blocks path traversal', async () => {
    const storage = new LocalStorageProvider(tempRoot);
    const { storageKey } = await storage.save({
      buffer: Buffer.from('hello'),
      folder: 'employee-documents',
      filename: 'sample.txt',
    });

    expect(storageKey).toBe('employee-documents/sample.txt');
    expect(await storage.exists(storageKey)).toBe(true);
    await storage.delete(storageKey);
    expect(await storage.exists(storageKey)).toBe(false);

    await expect(
      storage.save({
        buffer: Buffer.from('bad'),
        folder: '../../outside',
        filename: 'evil.txt',
      })
    ).rejects.toThrow(/Invalid storage path/);
  });
});
