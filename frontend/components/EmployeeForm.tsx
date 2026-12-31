"use client";

import { useMemo, useState } from "react";
import {
  COUNTRIES,
  COUNTRY_CURRENCY,
  DEPARTMENTS,
  JOB_TITLES_BY_DEPARTMENT,
} from "@/lib/catalog";
import type { Employee, EmployeePayload } from "@/lib/types";

type Props = {
  initial?: Employee;
  submitLabel: string;
  onSubmit: (payload: EmployeePayload) => Promise<void>;
};

export function EmployeeForm({ initial, submitLabel, onSubmit }: Props) {
  const [form, setForm] = useState<EmployeePayload>({
    employee_code: initial?.employee_code ?? "",
    first_name: initial?.first_name ?? "",
    last_name: initial?.last_name ?? "",
    email: initial?.email ?? "",
    country: initial?.country ?? "United States",
    department: initial?.department ?? "Engineering",
    job_title: initial?.job_title ?? "Software Engineer",
    hire_date: initial?.hire_date ?? "2024-01-15",
    salary_amount: initial?.salary_amount ?? "",
    currency: initial?.currency ?? "USD",
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const titles = useMemo(
    () => JOB_TITLES_BY_DEPARTMENT[form.department] ?? [],
    [form.department],
  );

  function update<K extends keyof EmployeePayload>(key: K, value: EmployeePayload[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        ...form,
        employee_code: form.employee_code?.trim() || undefined,
        salary_amount: String(form.salary_amount),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save employee");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid max-w-3xl gap-4 md:grid-cols-2">
      <label className="text-sm">
        First name
        <input
          required
          value={form.first_name}
          onChange={(event) => update("first_name", event.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
        />
      </label>
      <label className="text-sm">
        Last name
        <input
          required
          value={form.last_name}
          onChange={(event) => update("last_name", event.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
        />
      </label>
      <label className="text-sm md:col-span-2">
        Email
        <input
          required
          type="email"
          value={form.email}
          onChange={(event) => update("email", event.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
        />
      </label>
      <label className="text-sm">
        Employee code
        <input
          value={form.employee_code}
          onChange={(event) => update("employee_code", event.target.value)}
          placeholder="Assigned automatically if blank"
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
        />
      </label>
      <label className="text-sm">
        Hire date
        <input
          required
          type="date"
          value={form.hire_date}
          onChange={(event) => update("hire_date", event.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
        />
      </label>
      <label className="text-sm">
        Country
        <select
          value={form.country}
          onChange={(event) => {
            const country = event.target.value;
            setForm((current) => ({
              ...current,
              country,
              currency: COUNTRY_CURRENCY[country] ?? current.currency,
            }));
          }}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
        >
          {COUNTRIES.map((country) => (
            <option key={country}>{country}</option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        Department
        <select
          value={form.department}
          onChange={(event) => {
            const department = event.target.value;
            const nextTitles = JOB_TITLES_BY_DEPARTMENT[department] ?? [];
            setForm((current) => ({
              ...current,
              department,
              job_title: nextTitles.includes(current.job_title)
                ? current.job_title
                : nextTitles[0],
            }));
          }}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
        >
          {DEPARTMENTS.map((department) => (
            <option key={department}>{department}</option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        Job title
        <select
          value={form.job_title}
          onChange={(event) => update("job_title", event.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
        >
          {titles.map((title) => (
            <option key={title}>{title}</option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        Salary
        <input
          required
          type="number"
          min="1"
          step="0.01"
          value={form.salary_amount}
          onChange={(event) => update("salary_amount", event.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
        />
      </label>
      <label className="text-sm">
        Currency
        <input
          readOnly
          value={form.currency}
          className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
        />
      </label>
      {error ? <p className="text-sm text-red-700 md:col-span-2">{error}</p> : null}
      <div className="md:col-span-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-[#1c2b3a] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {saving ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
