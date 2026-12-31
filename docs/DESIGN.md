# Design notes

## Architecture

The product is a monorepo: a FastAPI service owns employee and salary data; a Next.js UI is the HR Manager’s workspace. The browser talks to `/api` on the same origin. Locally, Next.js rewrites `/api` to FastAPI. On Vercel, a single project uses Services so `/api` is routed to the Python backend and every other path to Next.js.

```mermaid
flowchart LR
  HR[HR Manager] --> UI[Next.js UI]
  UI -->|same-origin /api| API[FastAPI]
  API --> DB[(SQLite locally)]
  API --> PG[(Postgres when DATABASE_URL is set)]
  Seed[Seed script] --> DB
  Seed --> PG
```

Request flow for the directory:

```mermaid
sequenceDiagram
  participant UI as Next.js
  participant API as FastAPI
  participant DB as Database
  UI->>API: GET /api/employees?page&search&filters&sort
  API->>DB: COUNT + SELECT ... LIMIT/OFFSET
  DB-->>API: page of rows
  API-->>UI: items, total, page metadata
```

## Data model

One `employees` table holds identity, org placement, and **current** base salary:

- `employee_code`, `email` — unique
- `first_name`, `last_name`, `country`, `department`, `job_title`, `hire_date`
- `salary_amount`, `currency`

Salary lives on the employee because the in-scope question is current pay, not history. A separate salary table would add joins without answering a requirement we chose to leave out.

Indexes: `country`, `department`, `job_title`, `(country, job_title)`, `last_name`, `email`, `employee_code`.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Liveness |
| GET | `/api/employees` | Paginated list with search, filter, sort |
| POST | `/api/employees` | Create employee + salary |
| GET | `/api/employees/{id}` | View one record |
| PUT | `/api/employees/{id}` | Update employee + salary |
| DELETE | `/api/employees/{id}` | Delete |
| GET | `/api/meta/filters` | Distinct countries, departments, job titles |
| GET | `/api/insights/overview` | Headcount, countries, departments |
| GET | `/api/insights/by-country` | Headcount and pay stats by country |
| GET | `/api/insights/by-department` | Pay stats by department (USD) |
| GET | `/api/insights/by-job-title` | Pay stats by job title, optional country |
| GET | `/api/insights/distribution` | USD pay bands |
| GET | `/api/insights/roles` | Highest- and lowest-paid roles |

List responses never return the full 10,000 rows. Default page size is 25; the API caps it at 100.

## Currency

Country dashboards report **local currency**. Mixing INR and USD in one average would be meaningless.

Org-wide views (department, distribution, highest/lowest roles) convert to USD with **static reference rates** stored in code. That keeps answers stable for review. Rates are documented in the README; they are not live market data.

## Trade-offs

- **SQLite by default.** Zero-ops for the assessment, fast enough for 10k rows, and SQLAlchemy keeps a Postgres path open via `DATABASE_URL`.
- **Offset pagination.** Simple for an HR table with page numbers. At 10k rows, `OFFSET` is acceptable with indexes. Keyset pagination would matter at much larger scale.
- **No auth.** See requirements. CORS is limited to the local Next.js origin; production traffic is same-origin.
- **Median in SQL.** SQLite has no `MEDIAN()`. Window functions (`ROW_NUMBER` / `COUNT`) compute the middle value in the database for both SQLite and Postgres.

## Performance (10,000 employees)

- Pagination, search, filter, and sort run in SQL. The UI never downloads the full table.
- List queries use `LIMIT`/`OFFSET` plus a separate `COUNT(*)` with the same filters.
- Insight endpoints use `GROUP BY` aggregates. Median uses window functions, still in SQL.
- Seed uses bulk inserts and a fixed RNG seed so 10,000 rows load quickly and identically on every run.
- Filter metadata is a distinct query, not a client-side scan of employees.

## Serverless demo constraint

Vercel Functions have a read-only filesystem except `/tmp`, and instances are not shared. The demo therefore:

1. Builds a pre-seeded SQLite file at deploy time (`backend/scripts/build_seed_db.py`).
2. Copies it to `/tmp` on cold start.
3. Treats writes as **ephemeral**: a create/edit/delete is visible on that instance until it recycles, then the seeded snapshot returns.

For durable writes, set `DATABASE_URL` to a hosted Postgres database. The UI reads `/api/health` and shows a banner when storage is the ephemeral SQLite snapshot. That trade-off is documented in the README.

## Vercel routing

```mermaid
flowchart LR
  Browser --> Vercel
  Vercel -->|"/api/*"| FastAPI
  Vercel -->|"other paths"| NextJS[Next.js]
```

