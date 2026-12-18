import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  APP_NAME: z.string().min(1).default('EmployeeHub'),
  API_PREFIX: z.string().startsWith('/').default('/api/v1'),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  SESSION_SECRET: z
    .string()
    .min(32, 'SESSION_SECRET must be at least 32 characters long'),
  SESSION_TTL_HOURS: z.coerce.number().int().positive().default(24),
  COOKIE_NAME: z.string().min(1).default('employeehub_sid'),
  CSRF_COOKIE_NAME: z.string().min(1).default('employeehub_csrf'),
  STORAGE_PROVIDER: z.enum(['local']).default('local'),
  STORAGE_ROOT: z.string().min(1).default('./storage'),
  AUTHENTICATION_PROVIDER: z.enum(['password']).default('password'),
  EMAIL_PROVIDER: z.enum(['development']).default('development'),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
    .default('info'),
});

export function loadEnv(source = process.env) {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${formatted}`);
  }
  return parsed.data;
}

export const env = loadEnv();
