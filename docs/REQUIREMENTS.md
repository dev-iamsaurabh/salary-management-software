# ACME Salary Management — Requirements

## Goal

Replace ACME’s Excel-based salary tracking with a web application the HR Manager can use to maintain employee pay records and answer questions about how the organization pays people. ACME has **10,000 employees across multiple countries**.

## Persona

**HR Manager at ACME.** Works in the browser, not in SQL. Needs to find a person quickly, correct or update a salary, and answer leadership questions such as “What do we pay software engineers in India?” or “Which roles sit at the top and bottom of the pay range?” without exporting spreadsheets.

## Scope and features

1. **Employee directory** — server-side pagination, search (name, email, employee code), filters (country, department, job title), and sort. The list must stay usable at 10,000 rows.
2. **Employee and salary records** — create, view, edit, and delete an employee together with current base salary and currency.
3. **Pay insights** — a dashboard that answers real HR questions:
   - Headcount and min / max / average / median salary **by country** (local currency)
   - The same pay stats **by job title within a country**
   - Pay stats **by department**
   - **Headcount by country**
   - **Pay distribution** across the org (converted to USD so bands are comparable)
   - **Highest- and lowest-paid roles** (USD-normalized)
4. **Seed data** — a deterministic script that loads 10,000 realistic employees so the product can be reviewed without manual entry.
5. **Runnable product** — backend API, UI, tests, and a path to deploy the demo.

## Deliberately left out

| Left out | Why |
| --- | --- |
| Authentication and role-based access | The assessment persona is a single HR Manager. A login wall would hide the product from reviewers and is not the core problem. Production would add SSO before any real payroll data is stored. |
| Payroll, tax, benefits, bonuses, equity | Those are adjacent systems. The Excel pain described here is **base salary records and pay questions**. |
| Salary history and audit log | Useful for compliance, but the questions in scope are about **how ACME pays people today**. History can follow once current-state CRUD and insights are solid. |
| Live FX rates | Org-wide comparisons need a common currency. Static reference rates keep insights deterministic and reviewable; live rates would make the same question return different answers day to day. Country views stay in local currency. |
| CSV import / export | Valuable for the Excel migration, but seed data plus CRUD is enough to demonstrate the replacement workflow. Import is a follow-up once the record model is trusted. |
| Org chart, performance, headcount planning | Out of scope for salary management. |

## Success criteria

The HR Manager can open the app, page through 10,000 employees without loading them all into the browser, update a salary, and answer the insight questions above from the dashboard. Aggregates are computed in the database, not by shipping every row to the client.
