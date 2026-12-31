"use client";

import { useEffect, useMemo, useState } from "react";
import { getDashboard, getJobTitleInsights } from "@/lib/api";
import { COUNTRIES } from "@/lib/catalog";
import { formatMoney, formatNumber } from "@/lib/format";
import type { DashboardResponse, JobTitleInsight } from "@/lib/types";

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

export default function InsightsPage() {
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [country, setCountry] = useState("India");
  const [titles, setTitles] = useState<JobTitleInsight[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDashboard()
      .then(setDashboard)
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => {
    getJobTitleInsights(country)
      .then(setTitles)
      .catch((err: Error) => setError(err.message));
  }, [country]);

  const maxBucket = useMemo(() => {
    if (!dashboard) return 1;
    return Math.max(...dashboard.distribution.map((bucket) => bucket.headcount), 1);
  }, [dashboard]);

  if (error) {
    return <main className="px-6 py-8 text-red-700">{error}</main>;
  }
  if (!dashboard) {
    return <main className="px-6 py-8 text-slate-500">Loading pay insights…</main>;
  }

  const { overview } = dashboard;

  return (
    <main className="px-6 py-8">
      <p className="text-sm uppercase tracking-[0.18em] text-slate-500">How ACME pays people</p>
      <h2 className="mt-1 text-2xl font-semibold">Pay insights</h2>
      <p className="mt-2 max-w-3xl text-sm text-slate-600">
        Country figures stay in local currency. Department, distribution, and role
        comparisons use static USD rates so mixed currencies are not averaged together.
      </p>

      <section className="mt-6 grid gap-4 md:grid-cols-4">
        <StatCard label="Headcount" value={formatNumber(overview.headcount)} />
        <StatCard label="Countries" value={String(overview.country_count)} />
        <StatCard
          label="Median pay"
          value={formatMoney(overview.median_salary_usd, "USD")}
          hint="USD equivalent"
        />
        <StatCard
          label="Average pay"
          value={formatMoney(overview.avg_salary_usd, "USD")}
          hint="USD equivalent"
        />
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-4 py-3">
            <h3 className="font-semibold">Pay by country</h3>
            <p className="text-xs text-slate-500">Min, max, average, and median in local currency</p>
          </div>
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2">Country</th>
                <th className="px-4 py-2">Headcount</th>
                <th className="px-4 py-2">Min</th>
                <th className="px-4 py-2">Median</th>
                <th className="px-4 py-2">Avg</th>
                <th className="px-4 py-2">Max</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.by_country.map((row) => (
                <tr key={row.country} className="border-t border-slate-100">
                  <td className="px-4 py-2">{row.country}</td>
                  <td className="px-4 py-2">{formatNumber(row.headcount)}</td>
                  <td className="px-4 py-2">{formatMoney(row.min_salary, row.currency)}</td>
                  <td className="px-4 py-2">{formatMoney(row.median_salary, row.currency)}</td>
                  <td className="px-4 py-2">{formatMoney(row.avg_salary, row.currency)}</td>
                  <td className="px-4 py-2">{formatMoney(row.max_salary, row.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-semibold">Pay distribution</h3>
          <p className="text-xs text-slate-500">Headcount by USD salary band</p>
          <div className="mt-4 space-y-3">
            {dashboard.distribution.map((bucket) => (
              <div key={bucket.label}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{bucket.label}</span>
                  <span>{formatNumber(bucket.headcount)}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-[#1c2b3a]"
                    style={{ width: `${(bucket.headcount / maxBucket) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-4 py-3">
            <h3 className="font-semibold">Pay by department</h3>
            <p className="text-xs text-slate-500">USD equivalent across countries</p>
          </div>
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2">Department</th>
                <th className="px-4 py-2">Headcount</th>
                <th className="px-4 py-2">Median</th>
                <th className="px-4 py-2">Average</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.by_department.map((row) => (
                <tr key={row.department} className="border-t border-slate-100">
                  <td className="px-4 py-2">{row.department}</td>
                  <td className="px-4 py-2">{formatNumber(row.headcount)}</td>
                  <td className="px-4 py-2">{formatMoney(row.median_salary, "USD")}</td>
                  <td className="px-4 py-2">{formatMoney(row.avg_salary, "USD")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <h3 className="font-semibold">Job titles in a country</h3>
              <p className="text-xs text-slate-500">Local currency for the selected country</p>
            </div>
            <select
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              className="rounded-lg border border-slate-300 px-2 py-1 text-sm"
            >
              {COUNTRIES.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </div>
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2">Job title</th>
                <th className="px-4 py-2">Headcount</th>
                <th className="px-4 py-2">Median</th>
                <th className="px-4 py-2">Average</th>
              </tr>
            </thead>
            <tbody>
              {titles.map((row) => (
                <tr key={row.job_title} className="border-t border-slate-100">
                  <td className="px-4 py-2">{row.job_title}</td>
                  <td className="px-4 py-2">{formatNumber(row.headcount)}</td>
                  <td className="px-4 py-2">{formatMoney(row.median_salary, row.currency)}</td>
                  <td className="px-4 py-2">{formatMoney(row.avg_salary, row.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8 grid gap-6 md:grid-cols-2">
        <RoleTable title="Highest-paid roles" rows={dashboard.highest_paid_roles} />
        <RoleTable title="Lowest-paid roles" rows={dashboard.lowest_paid_roles} />
      </section>
    </main>
  );
}

function RoleTable({
  title,
  rows,
}: {
  title: string;
  rows: DashboardResponse["highest_paid_roles"];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-4 py-3">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-xs text-slate-500">Ranked by average USD salary</p>
      </div>
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-2">Role</th>
            <th className="px-4 py-2">Headcount</th>
            <th className="px-4 py-2">Median</th>
            <th className="px-4 py-2">Average</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.job_title} className="border-t border-slate-100">
              <td className="px-4 py-2">{row.job_title}</td>
              <td className="px-4 py-2">{formatNumber(row.headcount)}</td>
              <td className="px-4 py-2">{formatMoney(row.median_salary_usd, "USD")}</td>
              <td className="px-4 py-2">{formatMoney(row.avg_salary_usd, "USD")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
