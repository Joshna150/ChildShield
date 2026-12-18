# ChildShield AI — Missing Child Reporting & Alert Network

**Tagline:** *Report Faster. Search Smarter. Reunite Sooner.*

ChildShield AI is a full-stack missing-child reporting, case management, sighting coordination, and real-time alert platform connecting **Parents**, **Law Enforcement (Police)**, and **System Administrators** in a single role-secured web application.

---

## Table of Contents

1. [Problem Statement & Objectives](#problem-statement--objectives)
2. [Technology Stack](#technology-stack)
3. [System Architecture](#system-architecture)
4. [Folder Structure](#folder-structure)
5. [Database Overview](#database-overview)
6. [API Documentation](#api-documentation)
7. [Installation & Setup](#installation--setup)
8. [Environment Variables](#environment-variables)
9. [Running the Application](#running-the-application)
10. [Testing](#testing)

---

## Problem Statement & Objectives

### Problem Statement
Traditional missing-child reporting often relies on fragmented channels—delayed paperwork, disconnected communication between families and police stations, and unverified tips—leading to lost time during the critical early hours of a disappearance.

### Objectives
- Provide a structured, fast missing-child reporting workflow with photograph uploads and location context.
- Enforce strict Role-Based Access Control (RBAC) separating Parents, Police Officers, and Administrators.
- Give police officers real-time case visibility, report verification controls, sighting review queues, and paginated search/filtering.
- Maintain a chronological, transactional PostgreSQL audit trail (`child_status_history`) for every status transition.
- Deliver persistent and real-time notifications via PostgreSQL + Socket.IO.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, React Router DOM, Axios, Lucide React, Socket.IO Client |
| **Backend** | Node.js, Express 5, JSON Web Tokens (JWT), bcrypt, Helmet, Express Rate Limit, Socket.IO |
| **Database** | PostgreSQL (`pg` connection pool with transactions and constraints) |
| **Media Storage** | Cloudinary + Multer (`multer-storage-cloudinary`) |

---

## System Architecture

ChildShield follows a layered client-server architecture:

1. **React SPA (`frontend/`)**:
   - Role-aware routing via [`ProtectedRoute`](frontend/src/routes/ProtectedRoute.jsx) and [`AppRoutes`](frontend/src/routes/AppRoutes.jsx).
   - Centralized Axios client (`frontend/src/services/api.js`) with JWT Bearer injection and `401` session expiration handling.
   - Real-time notification listener (`frontend/src/hooks/useSocket.js`) connected to Socket.IO room channels (`user:<id>`, `role:<role>`).
2. **Express REST & Socket.IO Server (`backend/`)**:
   - Security middleware (`helmet`, strict `cors`, `express-rate-limit`, JWT verification checking active DB account state, RBAC middleware, centralized error handler).
   - Modular `routes -> controllers -> models` separation with parameterized SQL queries (`$1, $2, ...`) and `BEGIN/COMMIT/ROLLBACK` transactions for state changes.
   - HTTP server wraps Express and attaches Socket.IO (`backend/utils/socket.js`) with JWT handshake authentication.
3. **PostgreSQL (`database/`)**:
   - Relational schema with foreign keys, `CHECK` constraints, and targeted indexes across `users`, `missing_children`, `child_status_history`, `sightings`, and `notifications`.

For a detailed architecture walkthrough suitable for project evaluation, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Folder Structure

```text
childshield/
├── backend/
│   ├── config/
│   │   ├── cloudinary.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── admin.controller.js
│   │   ├── auth.controllers.js
│   │   ├── child.controller.js
│   │   ├── notification.controller.js
│   │   ├── police.controller.js
│   │   └── sighting.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   ├── role.middleware.js
│   │   └── upload.middleware.js
│   ├── models/
│   │   ├── admin.model.js
│   │   ├── child.model.js
│   │   ├── notification.model.js
│   │   ├── police.model.js
│   │   ├── sighting.model.js
│   │   └── user.model.js
│   ├── routes/
│   │   ├── admin.routes.js
│   │   ├── auth.routes.js
│   │   ├── child.routes.js
│   │   ├── notification.routes.js
│   │   ├── police.routes.js
│   │   └── sighting.routes.js
│   ├── tests/
│   │   └── api.test.js
│   ├── utils/
│   │   ├── AppError.js
│   │   ├── socket.js
│   │   └── validators.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── database/
│   ├── migrations/
│   │   └── 001_improve_schema.sql
│   └── schema.sql
├── docs/
│   └── ARCHITECTURE.md
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── parent/
│   │   │   ├── police/
│   │   │   └── shared/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Database Overview

Defined in [database/schema.sql](database/schema.sql) and [database/migrations/001_improve_schema.sql](database/migrations/001_improve_schema.sql):

| Table | Purpose | Key Relationships & Constraints |
| --- | --- | --- |
| `users` | Stores parent, police, and admin accounts | `email` UNIQUE; `role` CHECK (`parent`, `police`, `admin`); `is_active` boolean |
| `missing_children` | Core missing-child report records | `reported_by -> users(id)`; `verified_by -> users(id)`; `age` CHECK (`0..18`); `status` CHECK (`missing`, `under_investigation`, `found`, `closed`); `verification_status` CHECK (`pending`, `verified`, `rejected`) |
| `child_status_history` | Chronological audit trail of report status updates | `child_report_id -> missing_children(id)`; `changed_by -> users(id)` |
| `sightings` | Sighting leads attached to reports and reviewed by police | `child_report_id -> missing_children(id)`; `reported_by -> users(id)`; `reviewed_by -> users(id)`; `status` CHECK (`pending`, `verified`, `dismissed`) |
| `notifications` | User alerts for reports, verifications, sightings, and status updates | `user_id -> users(id)`; `child_report_id -> missing_children(id)` |

---

## API Documentation

Base URL: `http://localhost:5000/api`

### Authentication & Profile (`/api/auth`)
- `POST /api/auth/register` — Public parent registration (always assigns `parent` role)
- `POST /api/auth/login` — Email/password login returning JWT + user profile
- `POST /api/auth/verify` — Verify current JWT (`parent`, `police`, `admin`)
- `GET /api/auth/profile` — Get logged-in user's profile
- `PATCH /api/auth/profile` — Update logged-in user's `full_name` and `phone`
- `PATCH /api/auth/password` — Change password after verifying current password

### Missing Child Reports (`/api/children`)
- `GET /api/children/summary` — Public aggregate statistics (no personal data)
- `POST /api/children/report` — (`parent`) Submit missing-child report (`multipart/form-data` with optional `photo`)
- `GET /api/children/my-reports` — (`parent`) List reports submitted by the authenticated parent
- `GET /api/children` — (`police`, `admin`) List all reports with optional query filters
- `GET /api/children/:id` — (`parent` owner, `police`, `admin`) Get single report details
- `GET /api/children/:id/history` — (`parent` owner, `police`, `admin`) Get report status history
- `PATCH /api/children/:id/status` — (`police`, `admin`) Update report status and log history
- `PATCH /api/children/:id/verify` — (`police`, `admin`) Mark report `verified` or `rejected`

### Police Operations (`/api/police`)
- `GET /api/police/dashboard` — (`police`, `admin`) Case & sighting overview counts
- `GET /api/police/reports` — (`police`, `admin`) Paginated & filtered missing-child reports
- `GET /api/police/reports/:id` — (`police`, `admin`) Single report details
- `PATCH /api/police/reports/:id/status` — (`police`, `admin`) Update status, log history, notify parent
- `PATCH /api/police/reports/:id/verify` — (`police`, `admin`) Verify or reject report, notify parent

### Sightings (`/api/sightings`)
- `GET /api/sightings` — (`police`, `admin`) Paginated sightings review queue (`?status=pending|verified|dismissed`)
- `GET /api/sightings/report/:reportId` — (`parent` owner, `police`, `admin`) List sightings for a report
- `POST /api/sightings/report/:reportId` — (`parent`, `police`, `admin`) Submit a sighting lead
- `PATCH /api/sightings/:id/review` — (`police`, `admin`) Mark sighting `verified` or `dismissed`

### Notifications (`/api/notifications`)
- `GET /api/notifications` — List notifications for authenticated user
- `GET /api/notifications/unread-count` — Get unread count
- `PATCH /api/notifications/:id/read` — Mark a notification as read
- `PATCH /api/notifications/read-all` — Mark all notifications as read

### Admin Management (`/api/admin`)
- `GET /api/admin/dashboard` — (`admin`) System-wide user, report, and sighting statistics
- `GET /api/admin/users` — (`admin`) Paginated/searchable user directory
- `POST /api/admin/users` — (`admin`) Provision `police`, `admin`, or `parent` accounts
- `PATCH /api/admin/users/:id/status` — (`admin`) Activate or deactivate an account
- `PATCH /api/admin/users/:id/role` — (`admin`) Update a user's role
- `GET /api/admin/reports` — (`admin`) Monitor all reports
- `GET /api/admin/activity` — (`admin`) Chronological activity feed

---

## Installation & Setup

### Prerequisites
- Node.js 18+ (tested on Node.js 24)
- PostgreSQL 14+
- Cloudinary account (for child photograph uploads)

### 1. Database Setup
Create a PostgreSQL database (e.g., `childshield`) and run:
- On a **new** database: execute `database/schema.sql`.
- On an **existing** database: execute `database/migrations/001_improve_schema.sql`.

### 2. Backend Setup
```powershell
cd backend
npm install
copy .env.example .env
# Edit backend/.env with your PostgreSQL, JWT_SECRET, and Cloudinary credentials
```

### 3. Frontend Setup
```powershell
cd frontend
npm install
copy .env.example .env
```

---

## Environment Variables

### `backend/.env` (see `backend/.env.example`)
```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_NAME=childshield

JWT_SECRET=replace_with_a_long_random_secret_key
JWT_EXPIRES_IN=7d

cloudinary_cloud_name=your_cloud_name
cloudinary_api_key=your_api_key
cloudinary_api_secret=your_api_secret
```

### `frontend/.env` (see `frontend/.env.example`)
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## Running the Application

Open **two separate terminals**:

**Terminal 1 — Backend (`backend/`):**
```powershell
cd backend
npm run dev
```
Server runs on `http://localhost:5000`.

**Terminal 2 — Frontend (`frontend/`):**
```powershell
cd frontend
npm run dev
```
Frontend runs on `http://localhost:5173`.

---

## Testing

### Backend Integration Tests
Runs against your configured PostgreSQL database (test records are automatically cleaned up after execution):
```powershell
cd backend
npm test
```

### Frontend Lint & Production Build
```powershell
cd frontend
npm run lint
npm run build
```
