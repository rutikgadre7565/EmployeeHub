# EmployeeHub

**EmployeeHub** is a modular HR & Employee Management Progressive Web Application (PWA) built for **Deshmukh Infra Solutions LLP**.

> **Development Phase Notice:** This repository is currently in **Local Development (Sprint 1)**. It runs locally on `localhost` using dummy data and local storage. Do not deploy to production or store real employee Aadhaar/PAN/bank data without company approval.

---

## Technology Stack

- **Frontend:** React, Vite, JavaScript, Tailwind CSS, React Router DOM, Axios, React Hook Form, Zod, Lucide React
- **Backend:** Node.js (ES Modules), Express.js, Prisma ORM, PostgreSQL
- **Security & Auth:** `bcryptjs`, PostgreSQL-backed opaque sessions, HTTP-only cookies, CSRF token protection, `helmet`, `express-rate-limit`, `zod` validation
- **Logging & Testing:** Pino (`pino`, `pino-http`), Vitest, Supertest, React Testing Library

---

## Project Structure

```text
EmployeeHub/
├── frontend/               # React + Vite PWA client (http://localhost:5173)
├── backend/                # Express REST API + Prisma ORM (http://localhost:5000)
│   ├── prisma/             # Prisma schema & migrations
│   ├── src/                # Modular monolith source code
│   └── storage/            # Private local storage (ignored by Git)
├── docs/                   # Architecture, DB, config, and setup guides
├── backups/                # Local backups (ignored by Git)
├── .env.example            # Root environment variables template
└── README.md
```

---

## Quick Start (Local Development)

See the detailed step-by-step instructions in [docs/local-setup.md](docs/local-setup.md).

1. **Create PostgreSQL database:** `employeehub_db`
2. **Configure environment files:**
   - Copy `backend/.env.example` to `backend/.env` and set your PostgreSQL `DATABASE_URL` and `SESSION_SECRET`.
   - Copy `frontend/.env.example` to `frontend/.env`.
3. **Install dependencies & migrate database:**
   ```powershell
   cd backend
   npm install
   npx prisma migrate dev --name init
   npm run dev
   ```
4. **Start the frontend (in a second terminal):**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
5. Open `http://localhost:5173` in your browser and verify backend health at `http://localhost:5000/api/v1/health`.

---

## Documentation

- [Requirements](docs/requirements.md)
- [Architecture](docs/architecture.md)
- [Database Design](docs/database-design.md)
- [Module Dependencies](docs/module-dependencies.md)
- [Configuration Guide](docs/configuration.md)
- [Local Setup Guide](docs/local-setup.md)
