# EmployeeHub – Configuration Guide

All runtime configuration is loaded from environment variables and validated at startup using **Zod** (`backend/src/config/env.js`). If a required variable is missing or invalid, the backend refuses to start with a clear error message.

---

## 1. Backend Environment Variables (`backend/.env`)

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | Yes | `development` | `development`, `test`, or `production` |
| `PORT` | Yes | `5000` | Express server port |
| `API_PREFIX` | No | `/api/v1` | Base REST API prefix |
| `FRONTEND_URL` | Yes | `http://localhost:5173` | Allowed CORS origin |
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | — | Minimum 32-character secret used for cryptographic signing/hashing |
| `SESSION_TTL_HOURS` | No | `24` | Session lifetime in hours |
| `COOKIE_NAME` | No | `employeehub_sid` | Name of HTTP-only session cookie |
| `CSRF_COOKIE_NAME` | No | `employeehub_csrf` | Name of CSRF cookie |
| `STORAGE_PROVIDER` | No | `local` | Active storage provider (`local`) |
| `STORAGE_ROOT` | No | `./storage` | Local directory for private uploads/letters |
| `AUTHENTICATION_PROVIDER` | No | `password` | Active auth provider (`password`) |
| `EMAIL_PROVIDER` | No | `development` | Active email provider (`development`) |
| `LOG_LEVEL` | No | `info` | Pino log level (`fatal`, `error`, `warn`, `info`, `debug`) |

---

## 2. Frontend Environment Variables (`frontend/.env`)

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Yes | `http://localhost:5000/api/v1` | Backend API base URL |
| `VITE_APP_NAME` | No | `EmployeeHub` | Display application name |
