# EmployeeHub – Module Dependencies

EmployeeHub enforces strict module boundaries inside `backend/src/modules/`:

- **Rule 1:** No module may import another module's Prisma queries or private repository directly.
- **Rule 2:** Cross-module reads/writes go through exported Service interfaces or the internal `EventBus` (`backend/src/events/`).
- **Rule 3:** External I/O (filesystem, email, PDF rendering, auth strategy) must go through `backend/src/providers/`.

```mermaid
flowchart LR
    auth --> users
    auth --> authProvider["providers/authentication"]
    auth --> emailProvider["providers/email"]
    auth --> audit

    users --> audit
    employees --> departments
    employees --> designations
    employees --> audit
    employees --> events["events/eventBus"]

    designations --> departments
    documents --> employees
    documents --> storageProvider["providers/storage"]
    documents --> audit
    documents --> events

    letters --> employees
    letters --> pdfProvider["providers/pdf"]
    letters --> storageProvider
    letters --> audit
    letters --> events

    reports --> employees
    reports --> departments
    reports --> documents
    reports --> letters

    notifications --> events
    notifications --> emailProvider
    settings --> audit
```
