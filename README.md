# MediCore — Hospital Management Platform

A modern, production-ready hospital management SaaS platform built with Next.js, featuring role-based access control, real-time updates, EMR, and HIPAA-compliant audit logging.

## Tech Stack

![Tech Stack](.github/techstack.svg)

| Layer | Technology |
|-------|-----------|
| **Framework** | [Next.js 16](https://nextjs.org) (App Router) |
| **React** | v19 |
| **Language** | TypeScript 5.7 |
| **Styling** | Tailwind CSS v4 + shadcn/ui |
| **State** | Zustand |
| **Database** | Turso (libSQL) |
| **Validation** | Zod v4 |
| **Charts** | Recharts |
| **Auth** | Scrypt password hashing, token-based sessions |
| **Real-time** | SSE + WebSocket |
| **Testing** | Jest + ts-jest |
| **Deployment** | Docker multi-stage + docker-compose |

## Features

- **Role-Based Access** — Doctor, Nurse, Admin, CMO, and more with granular permissions
- **Patient Management** — Full CRUD with physician data scoping
- **Appointments** — Schedule, manage, and track with status workflow
- **Electronic Medical Records (EMR)** — Timeline, medications, allergies, vitals
- **Laboratory & Radiology** — Order and track tests with result management
- **Documents** — Upload, categorize, and retrieve patient documents
- **Executive Dashboard** — Real-time KPIs, charts, and alerts
- **Doctor Dashboard** — Clinical overview with critical patient alerts
- **Billing & Insurance** — Invoice management and claims tracking
- **Pharmacy** — Medication inventory and dispensing
- **Real-time Notifications** — SSE-based event streaming
- **AI Copilot** — Assistant for clinical decision support
- **Audit Logging** — HIPAA-compliant tracking of all data access
- **Reports** — CSV export for audit, patient, and appointment data

## Getting Started

### Prerequisites

- Node.js 22+
- A [Turso](https://turso.tech) database (or local libSQL instance)

### Environment

```bash
cp .env.example .env.local
```

Fill in your Turso credentials:

```env
DATABASE_URL=libsql://your-database.turso.io
DATABASE_AUTH_TOKEN=your-auth-token
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Seed Data

```bash
npx tsx lib/seed.ts
```

This creates sample patients, appointments, doctors, and RBAC roles.

### Test

```bash
npm test
```

## Docker

```bash
docker compose up --build
```

## Project Structure

```
app/
├── (app)/          # Authenticated pages (dashboard, patients, etc.)
├── (auth)/         # Login & register
└── api/            # REST API routes (29 route groups)

components/
├── dashboard/      # Sidebar, topbar, charts, shell
└── ui/             # shadcn primitives

lib/                # Core logic: auth, rbac, audit, db, validation
tests/              # E2E and unit tests
```

## API Overview

All API routes are under `/api/` and use Bearer token authentication (except health checks). Responses follow a consistent envelope:

```json
{ "ok": true, "data": {}, "error": null }
```

Key endpoints:
- `POST /api/auth/register` — Create account
- `POST /api/auth/login` — Get session token
- `GET /api/auth/me` — Current user info
- `GET /api/patients` — Patient list (scoped by role)
- `GET /api/appointments` — Appointment list (scoped by role)
- `GET /api/health` — Load balancer health check
- `GET /api/events` — SSE real-time event stream

## License

MIT
