# ACME Salary Management

Web app for ACME’s HR Manager to replace salary spreadsheets and answer how the organization pays people. The demo is seeded with **10,000 employees** across 10 countries.

## Architecture

- `backend/` — FastAPI, SQLAlchemy, SQLite (Postgres when `DATABASE_URL` is set)
- `frontend/` — Next.js App Router, TypeScript, Tailwind
- Browser calls same-origin `/api`. Locally, Next.js rewrites `/api` to FastAPI on port 8000. On Vercel, one project routes `/api` to the Python service and every other path to Next.js.

See [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md), [docs/DESIGN.md](docs/DESIGN.md), and [docs/AI_USAGE.md](docs/AI_USAGE.md).

## Setup

Python 3.12+ and Node.js 20+ are required.

```bash
# Backend
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Frontend
cd ../frontend
npm install
```

## Seed

From `backend/`, with the virtualenv active:

```bash
python scripts/seed.py
```

This writes `backend/data/salary.db` with 10,000 deterministic employees (RNG seed `42`). Re-running replaces the table. A full seed takes well under a second on a laptop.

## Run

Terminal 1:

```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Terminal 2:

```bash
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

- Pay insights: `/`
- Employee directory: `/employees`
- API health: `/api/health`

## Test

```bash
cd backend && source .venv/bin/activate && pytest
cd frontend && npm test
```

Backend tests use a temporary SQLite file per case. Frontend tests cover formatting, list query strings, and the employee form.

## Deploy to Vercel

One Vercel project can serve both apps. Import the repository and leave the **Root Directory** as the repo root so `vercel.json` can see `frontend/`, `backend/`, and the Services config.

| Setting | Value |
| --- | --- |
| Framework | Detected from `vercel.json` (`services`) |
| Root Directory | `.` (repository root) |
| Build / Output | Leave default; each service builds from its own root |
| Install | Vercel installs `frontend` Node deps and `backend` Python deps |
| Environment | Optional `DATABASE_URL` |

`vercel.json` sends `/api/*` to FastAPI (`backend/main.py` → `app`) and `/*` to Next.js.

### Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | No | Hosted Postgres URL (`postgres://` or `postgresql://`). If set, the API uses Postgres and seeds 10,000 employees when the table is empty. |
| *(none)* | — | Without `DATABASE_URL`, the backend build runs `python scripts/build_seed_db.py` and the function copies that snapshot to `/tmp`. |

No `NEXT_PUBLIC_*` API URL is required. The browser always calls `/api` on the deployment origin.

### SQLite on serverless

Vercel Functions can write only to `/tmp`, and instances are not shared. The demo therefore:

1. Builds a pre-seeded SQLite file during the backend build.
2. Copies it to `/tmp` on cold start.
3. Treats creates, edits, and deletes as **ephemeral**. A reviewer can try CRUD; a later cold start restores the 10,000-row snapshot.

That is acceptable for a public demo. It is not acceptable for real payroll. For durable writes, attach Postgres (Neon, Supabase, RDS, or Vercel Postgres) and set `DATABASE_URL` on the project. SQLAlchemy already speaks both dialects; org-wide insights still convert to USD with the same static rates.

Netlify is not the primary target: this repo’s Python service and `vercel.json` Services routing are written for Vercel.

### CLI deploy

A Vercel token is enough to deploy from a machine that has the CLI:

```bash
npm i -g vercel
vercel login   # or: export VERCEL_TOKEN=...
vercel --prod
```

This workspace did not have a Vercel token, so the project was not deployed from here.

## Currency

Country views use local currency. Department, distribution, and role rankings convert to USD with fixed rates in `backend/app/constants.py` (for example GBP 1.27, INR 0.012). Those rates keep answers stable for review; they are not live FX.

## What this demo does not include

Authentication, payroll, salary history, and CSV import are out of scope. See the requirements doc for the reasoning.
