process.env.NODE_ENV = 'test';
process.env.PORT = '5000';
process.env.FRONTEND_URL = 'http://localhost:5173';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/employeehub_db?schema=public';
process.env.SESSION_SECRET = 'test-only-session-secret-minimum-32-characters-long';
process.env.LOG_LEVEL = 'silent';
