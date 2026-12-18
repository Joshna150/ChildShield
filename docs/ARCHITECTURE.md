# ChildShield Architecture Overview

## 1. Architectural Pattern
ChildShield uses a **three-tier client–server architecture**:
1. **Presentation Layer (React + Vite + Tailwind CSS)**: Role-segregated dashboards and public safety portal communicating exclusively over HTTPS/JSON (`multipart/form-data` for image uploads) and WebSockets (Socket.IO).
2. **Application & Security Layer (Node.js + Express.js + Socket.IO)**: Stateless JWT authentication backed by active-account verification, role-based access control (`parent`, `police`, `admin`), input validation, rate limiting, Helmet headers, and centralized error handling.
3. **Persistence & Media Layer (PostgreSQL + Cloudinary)**: Relational PostgreSQL schema with ACID transactions for report creation and status transitions, paired with Cloudinary object storage for child photographs.

---

## 2. Security & Authorization Flow

```text
Client Request
   │
   ├─► Helmet + Scoped CORS + Rate Limiter
   │
   ├─► authenticateUser (JWT signature verify + DB active-account check)
   │
   ├─► authorizeRoles(...roles) (parent | police | admin)
   │
   └─► Controller Validation + Parameterized SQL / Transaction
          │
          └─► Centralized Error Handler (masks internal SQL/stack errors)
```

- **Public Registration Hardening**: `POST /api/auth/register` strictly assigns `role = 'parent'` regardless of request body fields.
- **Privileged Account Provisioning**: Only authenticated `admin` users can create `police` or `admin` accounts via `POST /api/admin/users` or modify account activation/roles.
- **Resource Ownership Enforcement**: Parents can view details, sightings, and status history only for reports where `reported_by = req.user.id`.

---

## 3. Core Workflow Data Flows

### A. Missing-Child Report Submission
1. Parent submits `POST /api/children/report` with child metadata and optional image.
2. Multer validates MIME type (`jpg`, `jpeg`, `png`, `webp`) and file size (`<= 5 MB`) before streaming to Cloudinary.
3. PostgreSQL transaction inserts into `missing_children` and logs an initial row in `child_status_history`.
4. Bulk notifications are inserted into `notifications` for all active `police` accounts and emitted in real time via Socket.IO (`role:police` / `user:<id>`).

### B. Police Verification, Status Updates & Sightings
1. Police verify authenticity via `PATCH /api/police/reports/:id/verify` (`verified` / `rejected`).
2. Status updates via `PATCH /api/police/reports/:id/status` execute inside a `BEGIN / COMMIT` transaction with `SELECT ... FOR UPDATE`, updating `missing_children` and appending to `child_status_history`.
3. Sighting leads (`POST /api/sightings/report/:reportId`) notify police and the report owner, and officers review leads via `PATCH /api/sightings/:id/review`.
