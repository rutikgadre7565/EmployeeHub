# EmployeeHub – Local Development Setup Guide

## Prerequisites

- **Node.js:** v20+ (verified on v24.18.0)
- **npm:** v10+ (verified on v11.16.0)
- **PostgreSQL:** v16+ (verified on PostgreSQL 18 running on `localhost:5432`)
- **Git:** v2.40+

---

## 1. Create the PostgreSQL Database

Open **pgAdmin** or **psql** (`SQL Shell`) and create the database:

```sql
CREATE DATABASE employeehub_db;
```

---

## 2. Configure Environment Variables

### Backend
Copy `backend/.env.example` to `backend/.env` and update `DATABASE_URL` with your actual PostgreSQL username and password, plus a long random `SESSION_SECRET`:

```powershell
cd D:\EmloyeeHub\backend
Copy-Item .env.example .env
```

### Frontend
Copy `frontend/.env.example` to `frontend/.env`:

```powershell
cd D:\EmloyeeHub\frontend
Copy-Item .env.example .env
```

---

## 3. Install Dependencies & Run Migrations

```powershell
cd D:\EmloyeeHub\backend
npm install
npx prisma generate
npx prisma migrate dev --name init
```

Optional seed (creates roles, initial admin/HR demo account, and sample dynamic workforce categories/designations):

```powershell
npm run db:seed
```

---

## 4. Run Backend and Frontend Locally

**Terminal 1 – Backend (`http://localhost:5000`):**
```powershell
cd D:\EmloyeeHub\backend
npm run dev
```

Verify health endpoint:
`http://localhost:5000/api/v1/health`

**Terminal 2 – Frontend (`http://localhost:5173`):**
```powershell
cd D:\EmloyeeHub\frontend
npm run dev
```

---

## 5. Run Tests

```powershell
# Backend tests
cd D:\EmloyeeHub\backend
npm test

# Frontend tests
cd D:\EmloyeeHub\frontend
npm test
```
