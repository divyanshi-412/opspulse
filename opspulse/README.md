# ◉ OpsPulse — DevOps Incident & Service Tracker

A full-stack **MERN** app that helps small engineering teams register their services, report incidents, track them through a status workflow, and see health at a glance on a dashboard.

> **Problem:** when something breaks, teams juggle chat threads and spreadsheets. Nobody knows what is active, how severe it is, who changed what, or how long fixes take. OpsPulse gives one place for that.

## Features

- **Auth** — register / login with JWT, bcrypt-hashed passwords, rate-limited auth routes
- **Services** — CRUD with environment (prod/staging/dev); live count of active incidents per service; cannot delete a service with unresolved incidents
- **Incidents** — create, view, edit, delete (reporter only); severity (low → critical); search, filter by status / severity / service; pagination
- **Status workflow** — `open ⇄ investigating → resolved → (reopen)`; invalid jumps rejected (HTTP 409) on the server and hidden in the UI
- **Timeline** — every update is logged with author, time and status change
- **Dashboard** — active incidents, resolved count, **mean time to resolve (MTTR)**, active-by-severity, most affected services, 7-day trend (MongoDB aggregation pipelines)
- **Validation & errors** — Zod schemas on every input, consistent JSON error shape, handling for bad IDs, duplicates, malformed JSON, expired tokens

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, plain CSS |
| Backend | Node.js, Express 4, Mongoose 8, Zod, JWT, bcryptjs, Helmet, CORS, express-rate-limit |
| Database | MongoDB |
| Testing | Jest, Supertest, mongodb-memory-server |

## Architecture

```
client (React, :5173) ──/api (Vite proxy)──▶ server (Express, :5000) ──▶ MongoDB
```

```
server/src
├── config/        env + DB connection
├── models/        User, Service, Incident (+ status transition map)
├── validators/    Zod schemas
├── middleware/    auth (JWT), validate, errorHandler
├── controllers/   auth, service, incident, stats (business logic)
├── routes/        route table
└── app.js / server.js   app (testable) vs. process start
client/src
├── api/           axios instance, token + 401 handling
├── context/       AuthContext
├── components/    Layout, IncidentForm, Badges, Feedback
└── pages/         Login, Dashboard, Incidents, IncidentDetail, Services
```

Design choices: `app.js` is separate from `server.js` so tests import the app without opening a port; the status state machine lives in the model so server and tests share one source of truth; search input is regex-escaped so users cannot inject patterns.

### API summary

| Method | Endpoint | Notes |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | returns `{ token, user }` |
| GET | `/api/auth/me` | current user |
| GET/POST | `/api/services` | list (with `openIncidents`) / create |
| PUT/DELETE | `/api/services/:id` | delete blocked if active incidents |
| GET | `/api/incidents?status&severity&service&q&page&limit` | paginated |
| POST | `/api/incidents` | create |
| GET/PATCH/DELETE | `/api/incidents/:id` | delete = reporter only |
| POST | `/api/incidents/:id/updates` | `{ message, status? }` timeline + transition |
| GET | `/api/stats` | dashboard aggregates |

## Setup

**Prerequisites:** Node 18+, MongoDB (local, Atlas, or `docker compose up -d`).

```bash
git clone <your-repo-url> && cd opspulse

# 1. Backend
cd server
cp .env.example .env        # set JWT_SECRET
npm install
npm run seed                # optional demo data: demo@opspulse.dev / password123
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

## Running tests

```bash
cd server && npm test
```

Covers: registration/login/validation, protected routes, incident CRUD, filtering/search/pagination, regex-injection safety, status transitions (valid + invalid), permission checks (403), service-delete guard, stats aggregation. Tests use an in-memory MongoDB, so no setup needed.

## Screenshots

> TODO: add `docs/dashboard.png`, `docs/incidents.png`, `docs/incident-detail.png` (and a short demo GIF/video link).

## Known limitations

- Single shared workspace (no teams/roles); any user can edit any incident, but only the reporter/owner can delete
- No real-time updates (page refresh / refetch required)
- JWT stored in `localStorage` (simple, but an httpOnly cookie would be more XSS-resistant)
- No frontend automated tests yet; frontend was tested manually
- Incident timeline is not paginated

## AI development experience (Code0)

> TODO — write this in your own words after you have actually used Code0. See the 3–5 entries below.

### Code0 tasks

| # | Task | How Code0 helped | What I verified myself | Outcome |
|---|------|------------------|------------------------|---------|
| 1 | _TODO_ | | | |
| 2 | _TODO_ | | | |
| 3 | _TODO_ | | | |
