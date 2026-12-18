# EmployeeHub – System Architecture

EmployeeHub follows a **Modular Monolithic Architecture** built for maintainability, security, and future extensibility without premature microservices complexity.

---

## 1. Architectural Principles

- **Separation of Concerns:** Routes -> Controllers -> Services -> Repositories / Prisma.
- **Dependency Inversion via Providers:** External concerns (authentication strategy, file storage, email delivery, PDF generation) sit behind stable provider contracts in `backend/src/providers/`.
- **Loose Coupling:** Modules interact through documented service interfaces and an internal `EventBus` rather than bypassing module boundaries.
- **Centralized Cross-Cutting Pipeline:** Environment validation at startup, Pino structured logging, Zod request validation, `asyncHandler`, and centralized `errorMiddleware` / `notFoundMiddleware`.

---

## 2. High-Level Request Flow

```mermaid
flowchart TD
    Client["React + Vite PWA (localhost:5173)"] -->|"Axios + Credentials + CSRF Header"| Security["Helmet, CORS, Cookie Parser, Rate Limit"]
    Security --> Router["/api/v1 Router"]
    Router --> AuthMW["Session Auth & RBAC Middleware"]
    AuthMW --> Validation["Zod Validation Middleware"]
    Validation --> Module["Module Controller & Service"]
    Module --> Prisma["Prisma ORM -> PostgreSQL"]
    Module --> Providers["Provider Registry (Auth / Storage / Email / PDF)"]
    Module --> Events["Internal EventBus -> Audit & Notifications"]
    Router -->|"Not Matched"| NotFound["notFoundMiddleware (404)"]
    Module -->|"Errors Forwarded"| ErrMW["errorMiddleware (Consistent JSON + Pino Log)"]
```

---

## 3. Architectural Decisions (ADRs)

1. **Opaque PostgreSQL Sessions vs Stateless JWT:** We store hashed opaque session tokens in the `Session` table and send the raw token in an `HttpOnly`, `SameSite=Lax` cookie. This gives instant session revocation on logout/deactivation, login activity visibility, and clean future 2FA/OTP gating.
2. **Database-Driven Workforce Categories & Designations:** Both `WorkforceCategory` and `Designation` live in PostgreSQL so Deshmukh Infra Solutions LLP can add office, construction, earth-moving, and machinery roles without touching code.
3. **Private Local Storage Outside `frontend/public`:** Files live in `backend/storage/` and are served only through authenticated API endpoints, never static public URLs.
