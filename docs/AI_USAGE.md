# AI usage

This assessment expects AI tools to be used on purpose, with the candidate still owning correctness. The notes below record what was asked of the agent, what was accepted, and how the result was checked.

## Tools

- Cursor cloud agent (Grok) for planning, implementation, tests, and docs
- Local pytest, Vitest, curl, and the running Next.js / FastAPI servers for verification

## Instructions given to the agent

The product brief was the Incubyte take-home: employee salary management for ACME’s HR Manager, 10,000 employees, Excel replacement, questions about how the org pays people.

Stack and delivery constraints given to the agent:

- Monorepo with FastAPI + SQLAlchemy + SQLite and Next.js + TypeScript
- First commit a one-page requirements document
- Incremental commits: requirements → design → backend models → API → tests → seed → frontend → insights → docs
- Server-side pagination, search, filter, sort
- Insights computed in SQL
- Deterministic 10,000-row seed
- Deployable to Vercel as a single project (Next.js + FastAPI)
- Do not squash history

Follow-up instruction after the first plan: skip a zip artifact and do not publish on Grok Build; make the app Vercel-deployable and document the serverless SQLite trade-off.

## How output was checked

| Area | Check |
| --- | --- |
| Requirements | Scope matches the persona; left-out items have a reason |
| Employee API | pytest covers create/read/update/delete, 409 conflicts, 404s, pagination, search, filter, sort |
| Insights | Known tiny payroll: UK median 200, US even-count median 25, job-title median 150, USD department stats, role ranking |
| Seed | Same seed rebuilds the same first employee; 10,000 rows include all 10 countries; local seed finished in ~0.2s |
| Frontend helpers | Vitest for money formatting, query strings, sort toggling, country → currency on the form |
| End to end | Seeded API returned 10,000 employees; Next.js rewrite reached FastAPI; create/update/delete succeeded through `/api` |
| Deploy shape | `vercel.json` routes `/api` to FastAPI and other paths to Next.js; health reports storage mode |

AI-generated code was not merged on faith. Failures that showed up in tests were fixed before the related commit: employee list fixtures that accidentally correlated country and department, a lowest-paid-role assertion that ignored USD conversion, and a Vitest cleanup leak.

## What was not delegated blindly

- Mixing INR and USD in one average was rejected; country views stay local, org-wide views convert with static rates
- Auth, payroll, and salary history stayed out of scope, as written in the requirements
- Serverless SQLite writes are documented as ephemeral instead of pretending Vercel has a durable local disk
