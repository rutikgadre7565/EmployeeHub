# EmployeeHub – Software Requirements Specification

**Client:** Deshmukh Infra Solutions LLP  
**Project Type:** Modular HR & Employee Management Progressive Web Application (PWA)  
**Environment:** Localhost demonstration first (PostgreSQL + Local Storage; no paid cloud services)

---

## 1. User Roles (RBAC)

- **Admin:** Full administrative access (HR user management, employees, departments, dynamic designations, documents, letters, reports, audit logs, application settings, backups).
- **HR:** Operational HR management (employees, departments/designations per permissions, document uploads/downloads, letter generation, permitted reports). Restricted from Admin-only settings, audit logs, and backups.
- **Employee:** Strict self-service access to their own profile, permitted fields, own documents, and own generated letters. Enforced on the backend to prevent IDOR.

---

## 2. Core Modules

1. **Authentication (Phase 1):** Email + password (`bcryptjs`), PostgreSQL-backed opaque sessions via HTTP-only cookies, CSRF protection, login attempt tracking & temporary lockout, rate limiting, logout, and forgot/reset password flow. *OTP (Email/SMS) is deferred to a future phase via `AuthProvider`.*
2. **Employee Management:** Full CRUD (soft deactivation rather than hard deletion), search, filter, pagination, compensation/employment fields, and `EmployeeHistory` timeline.
3. **Department & Dynamic Workforce Designation Management:** Fully database-driven departments, `WorkforceCategory` (e.g., Office, Field, Machinery), and `Designation` records (e.g., *DTH Supervisor*, *DTH Helper*, *Rotary Piling Machine Supervisor*, *Site Engineer*, *Machine Operator*, *General Helper*). Deactivating a designation preserves historical employee records.
4. **Document Management:** Private local storage outside `frontend/public/`, randomized filenames, extension/MIME/content validation, version tracking (`EmployeeDocumentVersion`), authenticated downloads, and strict exclusion from PWA offline caches.
5. **Official Company Letter Generation:** Deshmukh Infra Solutions LLP branding (logo, address, contacts, GSTIN `27AAWFD1433G1ZC`, watermark, footer) with 8 independent templates (Offer, Joining, Appointment, Resignation Acceptance, Experience, Relieving, Salary Increment, Promotion), preview, unique reference numbers, and template version tracking.
6. **Dashboard, Reports, Notifications, Audit & Backups:** Dynamic database-driven metrics, filterable CSV reports, event-driven in-app notifications, structured logging, immutable audit logs, and local backup/restore procedures.
