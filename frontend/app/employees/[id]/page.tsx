"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { deleteEmployee, getEmployee } from "@/lib/api";
import { formatMoney, fullName } from "@/lib/format";
import type { Employee } from "@/lib/types";

export default function EmployeeDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getEmployee(Number(params.id))
      .then(setEmployee)
      .catch((err: Error) => setError(err.message));
  }, [params.id]);

  async function onDelete() {
    if (!employee) return;
    const confirmed = window.confirm(`Delete ${fullName(employee)}? This cannot be undone.`);
    if (!confirmed) return;
    await deleteEmployee(employee.id);
    router.push("/employees");
  }

  if (error) {
    return <main className="px-6 py-8 text-red-700">{error}</main>;
  }
  if (!employee) {
    return <main className="px-6 py-8 text-slate-500">Loading employee…</main>;
  }

  const rows = [
    ["Employee code", employee.employee_code],
    ["Email", employee.email],
    ["Country", employee.country],
    ["Department", employee.department],
    ["Job title", employee.job_title],
    ["Hire date", employee.hire_date],
    ["Salary", formatMoney(employee.salary_amount, employee.currency)],
    ["Currency", employee.currency],
  ];

  return (
    <main className="px-6 py-8">
      <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Employee</p>
      <h2 className="mt-1 text-2xl font-semibold">{fullName(employee)}</h2>
      <dl className="mt-6 max-w-xl divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-2 px-4 py-3 text-sm">
            <dt className="text-slate-500">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex gap-3">
        <Link
          href={`/employees/${employee.id}/edit`}
          className="rounded-lg bg-[#1c2b3a] px-4 py-2 text-sm text-white"
        >
          Edit
        </Link>
        <button
          type="button"
          onClick={onDelete}
          className="rounded-lg border border-red-300 px-4 py-2 text-sm text-red-700"
        >
          Delete
        </button>
        <Link href="/employees" className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
          Back to directory
        </Link>
      </div>
    </main>
  );
}
