# EmployeeHub – Database Design

EmployeeHub uses **PostgreSQL** with **Prisma ORM** (`backend/prisma/schema.prisma`).

---

## 1. Core Design Rules

- **Soft Deactivation (`isActive`):** Roles, Users, Departments, Designations, WorkforceCategories, and Employees are deactivated rather than hard-deleted, preserving referential integrity (`onDelete: Restrict`) and historical auditability.
- **Hashed Tokens Only:** `Session.tokenHash` and `PasswordResetToken.tokenHash` store SHA-256 hashes of random tokens—never raw tokens.
- **Historical Snapshots:**
  - `EmployeeHistory` records old and new values when department, designation, salary, or status changes.
  - `EmployeeDocumentVersion` preserves every uploaded revision of an employee document.
  - `Letter` links to `LetterTemplate` and records the exact `templateVersion` and `payloadSnapshot` used at generation time.

---

## 2. Entity Summary

| Table | Purpose | Key Constraints / Notes |
| :--- | :--- | :--- |
| `Role` | RBAC roles (`ADMIN`, `HR`, `EMPLOYEE`) | `name` unique |
| `User` | Authentication credentials & lockouts | `email` unique, `roleId` FK |
| `Session` | Active/revoked HTTP-only cookie sessions | `tokenHash` unique, indexed on `userId` & `expiresAt` |
| `PasswordResetToken` | Expiring single-use reset tokens | `tokenHash` unique, indexed on `userId` |
| `CompanyProfile` | Official company details for letters/UI | Stores Deshmukh Infra Solutions LLP metadata |
| `WorkforceCategory` | Dynamic categories (Office, Field, Machinery) | `code` & `name` unique |
| `Department` | Organizational departments | `code` & `name` unique |
| `Designation` | Dynamic job titles linked optionally to Dept & Category | `code` & `title` unique, `onDelete: Restrict` |
| `Employee` | Core employee record | `employeeCode` & `email` unique, optional 1:1 `userId` |
| `EmployeeHistory` | Timeline of employee role/dept/salary/status changes | `employeeId` FK, `changedById` FK |
| `EmployeeDocument` | Logical document slot per employee/category | `employeeId` FK, tracks `currentVersion` |
| `EmployeeDocumentVersion` | File metadata & private `storageKey` per version | `storageKey` unique, `documentId` FK |
| `LetterTemplate` | Independent templates for the 8 official letter types | `letterType` unique, `version` integer |
| `Letter` | Generated PDF letters with unique reference numbers | `referenceNumber` unique, `templateVersion` captured |
| `Notification` | In-app notifications for users | `recipientUserId` FK, indexed on `isRead` |
| `AuditLog` | Immutable security & business audit trail | Separate from diagnostic Pino logs |
| `ApplicationSetting` | Key-value runtime configuration stored in DB | `key` unique |
